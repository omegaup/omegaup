#!/usr/bin/env python3

'''Send messages to Contest queue in rabbitmq'''

import argparse
import datetime
import json
import logging
import os
import sys

from typing import List, Optional, Sequence
import mysql.connector
import mysql.connector.cursor
import omegaup.api
import pika

import database.contest
import rabbitmq_connection
import rabbitmq_producer

sys.path.insert(
    0,
    os.path.join(
        os.path.dirname(os.path.dirname(os.path.realpath(__file__))), "."))
import lib.db   # pylint: disable=wrong-import-position
import lib.logs  # pylint: disable=wrong-import-position


class FailedScoreboardsError(Exception):
    '''Raised when a batch ends with scoreboards that were not retrieved.'''
    def __init__(
            self,
            failed_ids: Sequence[int],
            unconfirmed_ids: Sequence[int] = (),
    ) -> None:
        self.failed_ids: List[int] = list(failed_ids)
        self.unconfirmed_ids: List[int] = list(unconfirmed_ids)
        message = 'Could not get the scoreboard of %d contest(s): %s' % (
            len(self.failed_ids),
            ', '.join(str(item) for item in self.failed_ids))
        if self.unconfirmed_ids:
            message += '; the broker did not confirm %d message(s): %s' % (
                len(self.unconfirmed_ids),
                ', '.join(str(item) for item in self.unconfirmed_ids))
        super().__init__(message)


def send_contest_message_to_client(
        *,
        cur: mysql.connector.cursor.MySQLCursorDict,
        channel: pika.adapters.blocking_connection.BlockingChannel,
        date_lower_limit: datetime.datetime = datetime.datetime(2005, 1, 1),
        date_upper_limit: datetime.datetime = datetime.datetime.now(),
        client: omegaup.api.Client,
        queue: str = 'contest',
        routing_key: str = 'ContestQueue',
) -> None:
    '''Send messages to the given contest queue.'''
    contest_producer = rabbitmq_producer.RabbitmqProducer(
        queue=queue,
        exchange='certificates',
        routing_key=routing_key,
        channel=channel
    )

    failed_scoreboards: List[int] = []
    contests = get_contests_from_db(
        cur=cur,
        date_lower_limit=date_lower_limit,
        date_upper_limit=date_upper_limit,
        client=client,
        failed_contests=failed_scoreboards,
    )

    failed_contests: List[int] = []

    for contest in contests:
        message = json.dumps(contest._asdict())
        try:
            contest_producer.send_message(message)
        except rabbitmq_producer.MessageNotConfirmedError:
            logging.exception(
                'Contest %s was not confirmed by the broker',
                contest.contest_id)
            failed_contests.append(contest.contest_id)

    if failed_scoreboards:
        raise FailedScoreboardsError(failed_scoreboards, failed_contests)
    if failed_contests:
        raise rabbitmq_producer.UnconfirmedPublicationsError(failed_contests)


def get_contests_from_db(
    *,
    cur: mysql.connector.cursor.MySQLCursorDict,
    date_lower_limit: datetime.datetime,
    date_upper_limit: datetime.datetime,
    client: omegaup.api.Client,
    failed_contests: Optional[List[int]] = None,
) -> List[database.contest.ContestCertificate]:
    ''''A intermediate function in order to mock the original one'''
    certificates = database.contest.get_all_certificates_for_contests(cur=cur)

    return database.contest.get_contests(
        cur=cur,
        date_lower_limit=date_lower_limit,
        date_upper_limit=date_upper_limit,
        certificates=certificates,
        client=client,
        failed_contests=failed_contests,
    )


def main() -> None:
    '''Main entrypoint.'''
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--api-token', type=str, help='omegaup api token')
    parser.add_argument('--url',
                        type=str,
                        help='omegaup api URL',
                        default='https://omegaup.com')
    parser.add_argument('--date-lower-limit',
                        type=lambda s:
                        datetime.datetime.strptime(s, '%Y-%m-%d'),
                        help='date lower limit',
                        default=datetime.datetime(2005, 1, 1))
    parser.add_argument('--date-upper-limit',
                        type=lambda s:
                        datetime.datetime.strptime(s, '%Y-%m-%d'),
                        help='date upper limit',
                        default=datetime.datetime.today())
    lib.db.configure_parser(parser)
    lib.logs.configure_parser(parser)

    rabbitmq_connection.configure_parser(parser)

    args = parser.parse_args()
    lib.logs.init(parser.prog, args)

    logging.info('Started')
    dbconn = lib.db.connect(lib.db.DatabaseConnectionArguments.from_args(args))
    client = omegaup.api.Client(api_token=args.api_token, url=args.url)
    try:
        with dbconn.cursor(buffered=True, dictionary=True) as cur, \
            rabbitmq_connection.connect(username=args.rabbitmq_username,
                                        password=args.rabbitmq_password,
                                        host=args.rabbitmq_host,
                                        ) as channel:
            send_contest_message_to_client(
                cur=cur,
                channel=channel,
                date_lower_limit=args.date_lower_limit,
                date_upper_limit=args.date_upper_limit,
                client=client)
        logging.info('Done')
    finally:
        dbconn.conn.close()


if __name__ == '__main__':
    main()
