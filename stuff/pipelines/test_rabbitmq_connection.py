#!/usr/bin/env python3

'''test rabbitmq connection module.'''

import time
from typing import cast

import pytest
import pika
import pika.exceptions
import rabbitmq_connection
import test_credentials


@pytest.mark.parametrize(
    'exchange, expected',
    [
        ('certificates', True),
        ('wrong_exchange_name', False),
    ],
)  # type: ignore
def test_rabbitmq_connection(exchange: str, expected: bool) -> None:
    '''Test rabbitmq'''
    with rabbitmq_connection.connect(
            username=test_credentials.OMEGAUP_USERNAME,
            password=test_credentials.OMEGAUP_PASSWORD,
            host=test_credentials.RABBITMQ_HOST
    ) as channel:
        result = channel.queue_declare(queue='', exclusive=True)
        queue_name = result.method.queue
        assert queue_name is not None
        routing_key = 'RabbitMQConnectionTest'
        channel.confirm_delivery()
        if expected:
            channel.queue_bind(
                exchange=exchange,
                queue=queue_name,
                routing_key=routing_key)
            channel.basic_publish(
                exchange=exchange,
                routing_key=routing_key,
                body=b'value')
            method, _, body = channel.basic_get(queue_name, auto_ack=True)
            assert method is not None
            assert cast(bytes, body) == b'value'
        else:
            with pytest.raises(pika.exceptions.ChannelClosedByBroker):
                channel.basic_publish(
                    exchange=exchange,
                    routing_key=routing_key,
                    body=b'value')


def test_unrecoverable_message_reaches_dlq() -> None:
    '''An unrecoverable contest message is routed by the policy to the DLQ.'''
    body = b'dlq-policy-integration-test'
    with rabbitmq_connection.connect(
            username=test_credentials.OMEGAUP_USERNAME,
            password=test_credentials.OMEGAUP_PASSWORD,
            host=test_credentials.RABBITMQ_HOST
    ) as channel:
        state = channel.queue_declare(queue='contest-dlq', passive=True)
        assert state.method.message_count == 0
        channel.confirm_delivery()
        channel.basic_publish(
            exchange='certificates',
            routing_key='ContestQueue',
            body=body,
            mandatory=True,
            properties=pika.BasicProperties(delivery_mode=2))

        deadline = time.monotonic() + 5
        while time.monotonic() < deadline:
            method, properties, received = channel.basic_get(
                queue='contest-dlq', auto_ack=False)
            if method is None:
                time.sleep(0.1)
                continue
            assert cast(bytes, received) == body
            headers = cast(pika.BasicProperties, properties).headers or {}
            death = headers['x-death'][0]
            assert death['queue'] == 'contest'
            assert death['reason'] == 'rejected'
            delivery = cast(pika.spec.Basic.Deliver, method)
            channel.basic_ack(cast(int, delivery.delivery_tag))
            return

        pytest.fail('The unrecoverable message did not reach contest-dlq')
