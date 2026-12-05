#!/usr/bin/env python3

'''Implementation of rabbitmq client.'''

import logging
from typing import Callable, cast
import pika

import rabbitmq_connection


MAX_RETRIES = 5
RETRY_COUNT_HEADER = 'x-retry-count'


ClientCallback = Callable[
    [
        pika.adapters.blocking_connection.BlockingChannel,
        pika.spec.Basic.Deliver,
        pika.spec.BasicProperties,
        bytes,
    ], None]


class UnrecoverableMessageError(Exception):
    '''Raised when a message can never be processed; must not be requeued.'''


class TransientMessageError(Exception):
    '''Raised when a message fails temporarily and may be retried.'''


def _retry_count(properties: pika.spec.BasicProperties) -> int:
    '''Returns a valid retry count.'''
    try:
        return max(0, int((properties.headers or {}).get(
            RETRY_COUNT_HEADER, 0)))
    except (TypeError, ValueError, OverflowError):
        return 0


def _retry(
        channel: pika.adapters.blocking_connection.BlockingChannel,
        body: bytes,
        properties: pika.spec.BasicProperties,
        count: int) -> None:
    '''Publishes a persistent retry.'''
    headers = dict(properties.headers or {})
    headers[RETRY_COUNT_HEADER] = count
    channel.basic_publish(
        exchange=rabbitmq_connection.CERTIFICATES_EXCHANGE,
        routing_key=rabbitmq_connection.RETRY_ROUTING_KEY,
        body=body,
        mandatory=True,
        properties=pika.BasicProperties(delivery_mode=2, headers=headers))


def _process_and_ack(
        *,
        channel: pika.adapters.blocking_connection.BlockingChannel,
        method: pika.spec.Basic.Deliver,
        properties: pika.spec.BasicProperties,
        body: bytes,
        callback: ClientCallback) -> None:
    try:
        callback(channel, method, properties, body)
    except UnrecoverableMessageError:
        logging.exception(
            'Message is unrecoverable, nacking without requeue'
        )
        if channel.is_open:
            channel.basic_nack(
                delivery_tag=cast(int, method.delivery_tag),
                requeue=False)
        return
    except TransientMessageError:
        if not channel.is_open:
            return
        count = _retry_count(properties)
        if count >= MAX_RETRIES:
            logging.exception('Max retries reached, routing to the DLQ')
            channel.basic_nack(
                delivery_tag=cast(int, method.delivery_tag), requeue=False)
            return
        logging.exception('Scheduling retry %d of %d', count + 1, MAX_RETRIES)
        _retry(channel, body, properties, count + 1)
        channel.basic_ack(delivery_tag=cast(int, method.delivery_tag))
        return
    if channel.is_open:
        channel.basic_ack(delivery_tag=cast(int, method.delivery_tag))


def receive_messages(
        *, queue: str, exchange: str, routing_key: str,
        channel: pika.adapters.blocking_connection.BlockingChannel,
        callback: ClientCallback,
        stop_after_message: bool = False) -> None:
    '''Receive messages from a queue, acking after a successful callback.'''

    channel.exchange_declare(exchange=exchange,
                             durable=True,
                             exchange_type='direct')
    channel.queue_declare(queue=queue,
                          durable=True,
                          exclusive=False)
    channel.queue_bind(exchange=exchange,
                       queue=queue,
                       routing_key=routing_key)
    channel.confirm_delivery()
    channel.basic_qos(prefetch_count=1)
    if stop_after_message:
        method, properties, body = channel.basic_get(
            queue=queue,
            auto_ack=False)

        if method is not None and properties is not None and body is not None:
            _process_and_ack(
                channel=channel,
                method=cast(pika.spec.Basic.Deliver, method),
                properties=properties,
                body=cast(bytes, body),
                callback=callback)
        return

    def _on_message_callback(
            channel: pika.adapters.blocking_connection.BlockingChannel,
            method: pika.spec.Basic.Deliver,
            properties: pika.spec.BasicProperties,
            body: bytes) -> None:
        _process_and_ack(
            channel=channel,
            method=method,
            properties=properties,
            body=body,
            callback=callback)

    channel.basic_consume(queue=queue,
                          on_message_callback=_on_message_callback,
                          auto_ack=False)
    try:
        channel.start_consuming()
    except KeyboardInterrupt:
        channel.stop_consuming()
