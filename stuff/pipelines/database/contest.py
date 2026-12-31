#!/usr/bin/env python3

'''Mysql queries to generate messages for contests'''

import datetime
import logging
from typing import Dict, List, NamedTuple, Optional, Set

import mysql.connector
import mysql.connector.cursor
import omegaup.api


class Ranking(NamedTuple):
    '''Relevant information for ranking users.'''
    username: str
    place: str


class ContestCertificate(NamedTuple):
    '''Relevant information for contests.'''
    certificate_cutoff: int
    alias: str
    scoreboard_url: str
    contest_id: int
    ranking: List[Dict[str, str]]


class UserContestCertificate(NamedTuple):
    '''Relevant information for user contest certificates.'''
    username: str
    contest_id: str


def get_all_certificates_for_contests(
    *,
    cur: mysql.connector.cursor.MySQLCursorDict
) -> List[UserContestCertificate]:
    '''
    Get all certificates previously registered in order to avoid duplicated
    entries for a user contest
    '''

    cur.execute(
        '''
        SELECT
            i.username,
            c.contest_id
        FROM
            Certificates ce
        INNER JOIN
            Contests c
        ON
            c.contest_id = ce.contest_id
        INNER JOIN
            Identities i
        ON
            i.identity_id = ce.identity_id;
        ''')

    data: List[UserContestCertificate] = []
    for row in cur:
        user_contest = UserContestCertificate(
            username=row['username'],
            contest_id=row['contest_id'],
        )
        data.append(user_contest)
    return data


def get_contests(
        *,
        cur: mysql.connector.cursor.MySQLCursorDict,
        date_lower_limit: datetime.datetime,
        date_upper_limit: datetime.datetime,
        certificates: List[UserContestCertificate],
        client: omegaup.api.Client,
        failed_contests: Optional[List[int]] = None,
) -> List[ContestCertificate]:
    '''Get information of the contests that have already finished.

    If failed_contests is given, the ids of the contests whose scoreboard could
    not be retrieved are appended to it and the remaining contests are still
    returned. Otherwise, the first error is propagated.
    '''

    cur.execute(
        '''
        SELECT
            certificate_cutoff,
            c.contest_id,
            alias,
            scoreboard_url
        FROM
            Contests c
        INNER JOIN
            Problemsets p
        ON
            c.problemset_id = p.problemset_id
        WHERE
            finish_time >= %s
            AND finish_time <= %s
            AND finish_time <= NOW()
            AND NOT EXISTS (
                SELECT
                    1
                FROM
                    Problemset_Identities pi
                WHERE
                    pi.problemset_id = c.problemset_id
                    AND pi.end_time > NOW()
            )
            AND certificates_status NOT IN ('generated', 'fatal_error');
        ''', (date_lower_limit,
              date_upper_limit.replace(hour=23, minute=59, second=59))
    )
    data: List[ContestCertificate] = []
    for row in cur:
        try:
            scoreboard = client.contest.scoreboard(
                contest_alias=row['alias'],
                token=row['scoreboard_url'])
        except Exception:  # pylint: disable=broad-except
            if failed_contests is None:
                raise
            logging.exception(
                'Failed to get the scoreboard of contest %s',
                row['contest_id'])
            failed_contests.append(row['contest_id'])
            continue
        ranking: List[Dict[str, str]] = []
        users_contest: List[UserContestCertificate] = [
            certificate for certificate in certificates
            if certificate.contest_id == row['contest_id']
        ]
        for position in scoreboard.ranking:
            existing_certificates = [
                record for record in users_contest
                if record.username == position.username
            ]
            if len(existing_certificates) > 0:
                continue
            ranking.append(Ranking(
                username=position.username,
                place=f'{position.place}')._asdict())
        contest = ContestCertificate(
            certificate_cutoff=row['certificate_cutoff'],
            alias=row['alias'],
            scoreboard_url=row['scoreboard_url'],
            contest_id=row['contest_id'],
            ranking=ranking
        )
        data.append(contest)
    return data


def get_certified_usernames(
    cur: mysql.connector.cursor.MySQLCursorDict,
    contest_id: int
) -> Set[str]:
    '''Returns the usernames that already have a certificate for a contest.'''
    cur.execute('''
        SELECT
            i.username
        FROM
            Certificates ce
        INNER JOIN
            Identities i
        ON
            i.identity_id = ce.identity_id
        WHERE
            ce.contest_id = %s
            AND ce.certificate_type = 'contest';''', (contest_id,))
    return {row['username'] for row in cur.fetchall()}


def get_users_ids(
    cur: mysql.connector.cursor.MySQLCursorDict,
    usernames: List[str]
) -> Dict[str, Optional[int]]:
    '''Returns a mapping of usernames to user ids (or None).'''
    if not usernames:
        return {}
    placeholders = ', '.join(['%s'] * len(usernames))
    cur.execute(f'''
        SELECT
            username,
            user_id
        FROM
            Identities
        WHERE
            username IN ({placeholders})''', tuple(usernames))
    results = cur.fetchall()
    user_id_map: Dict[str, Optional[int]] = {
        row['username']: row['user_id'] for row in results
    }
    return {username: user_id_map.get(username) for username in usernames}


def get_contest_title(
    cur: mysql.connector.cursor.MySQLCursorDict,
    contest_id: int
) -> str:
    '''Returns the title of the contest.'''
    cur.execute('''
        SELECT
            title
        FROM
            Contests
        WHERE
            contest_id = %s''', (contest_id,))
    result = cur.fetchone()
    return str(result['title'])
