#!/usr/bin/env python3

'''Mysql queries to calculate the coder of the month candidates and winners'''

import datetime
import logging
from typing import Dict, List, NamedTuple

import mysql.connector
import mysql.connector.cursor
from cron.utils import (
    UserProblems,
    UserRank,
    get_first_day_of_next_month,
)


class Problem(NamedTuple):
    '''Information for solved problems in the selected month'''
    problem_id: int
    alias: str
    score: float


def check_existing_coder_of_the_month(
    cur_readonly: mysql.connector.cursor.MySQLCursorDict,
    first_day_of_the_next_month: datetime.date,
    category: str,
) -> bool:
    '''Make sure there are not already selected coder of the month'''

    logging.info('Checking if coder of the month already exists')

    cur_readonly.execute(
        '''
            SELECT
                COUNT(*) AS `count`
            FROM
                `Coder_Of_The_Month`
            WHERE
                `time` = %s AND
                `selected_by` IS NOT NULL AND
                `category` = %s;
            ''', (first_day_of_the_next_month, category))

    count = int(cur_readonly.fetchone()['count'])

    return count > 0


def remove_coder_of_the_month_candidates(
    cur: mysql.connector.cursor.MySQLCursorDict,
    first_day_of_the_next_month: datetime.date,
    category: str,
) -> None:
    '''Remove coder of the month candidates for the next month'''

    logging.info('Removing coder of the month candidates')

    cur.execute(
        '''
            DELETE FROM
                `Coder_Of_The_Month`
            WHERE
                `time` = %s AND
                `category` = %s;
            ''', (first_day_of_the_next_month, category))


def get_last_12_coders_of_the_month(
    cur_readonly: mysql.connector.cursor.MySQLCursorDict,
    first_day_of_current_month: datetime.date,
    category: str,
) -> List[int]:
    '''Returns the user ids of the last 12 coders of the month.

    They are user ids rather than usernames so that a winner stays excluded
    whichever of their identities they solve problems with.
    '''

    # Note: This query should be always syncronized with the one in the
    # function getCodersOfTheMonth located in the /DAO/CoderOfTheMonth.php file
    # Uses LEFT JOIN to pre-computed "selected months" instead of correlated
    # NOT EXISTS for better performance (index idx_category_time_selected).
    sql = '''
          SELECT
              cm.time,
              cm.user_id,
              i.username,
              IFNULL(i.country_id, 'xx') AS country_id,
              e.email,
              IFNULL(ur.classname, 'user-rank-unranked') AS classname
          FROM
              Coder_Of_The_Month cm
          INNER JOIN
              Users u ON u.user_id = cm.user_id
          INNER JOIN
              Identities i ON i.identity_id = u.main_identity_id
          LEFT JOIN
              Emails e ON e.email_id = u.main_email_id
          LEFT JOIN
              User_Rank ur ON ur.user_id = cm.user_id
          LEFT JOIN (
              SELECT time, category
              FROM Coder_Of_The_Month
              WHERE selected_by IS NOT NULL
                  AND category = %s
                  AND time <= %s
                  AND time > DATE_SUB(%s, INTERVAL 12 MONTH)
              GROUP BY time, category
          ) selected_months
              ON selected_months.time = cm.time
              AND selected_months.category = cm.category
          WHERE
              (cm.selected_by IS NOT NULL
              OR (cm.`ranking` = 1 AND selected_months.time IS NULL))
              AND cm.category = %s
              AND cm.time <= %s
              AND cm.time > DATE_SUB(%s, INTERVAL 12 MONTH)
          ORDER BY
              cm.time DESC
          LIMIT
              0, 12;
    '''
    cur_readonly.execute(
        sql,
        (
            category,
            first_day_of_current_month,
            first_day_of_current_month,
            category,
            first_day_of_current_month,
            first_day_of_current_month,
        ),
    )

    coders: List[int] = []
    for row in cur_readonly.fetchall():
        coders.append(row['user_id'])

    return coders


def insert_coder_of_the_month_candidates(
    cur: mysql.connector.cursor.MySQLCursorDict,
    first_day_of_next_month: datetime.date,
    ranking: int,
    category: str,
    candidate: UserRank,
) -> None:
    '''Insert coder of the month candidates'''

    cur.execute(
        '''
            INSERT INTO
                `Coder_Of_The_Month` (
                    `user_id`,
                    `time`,
                    `ranking`,
                    `school_id`,
                    `category`,
                    `score`,
                    `problems_solved`
                )
            VALUES (
                %s,
                %s,
                %s,
                %s,
                %s,
                %s,
                %s
            );
            ''',
        (candidate.user_id, first_day_of_next_month, ranking,
         candidate.school_id, category, candidate.score,
         candidate.problems_solved))


def get_cotm_eligible_users(
    cur_readonly: mysql.connector.cursor.MySQLCursorDict,
    first_day_of_current_month: datetime.date,
    first_day_of_next_month: datetime.date,
    category: str,
    last_12_coders: List[int],
) -> List[UserRank]:
    '''Returns the list of eligible users for coder of the month.

    A user can own several identities (for example a group identity linked
    with `User::apiAssociateIdentity`), so the accepted runs of all of them
    count for the user, who appears once with their main identity. Identities
    that are not linked to a user are not eligible. The `female` category
    looks at the gender of the user's main identity, so it does not depend
    on which identity solved the problems.
    '''

    if category == 'female':
        gender_clause = " AND mi.gender = 'female'"
    else:
        gender_clause = ""

    if not last_12_coders:
        last_12_coders_clause = ''
    else:
        placeholders = ', '.join(['%s'] * len(last_12_coders))
        last_12_coders_clause = f'AND u.user_id NOT IN ({placeholders})'
    logging.info(
        'Getting the list of eligible users in the category [%s] for coder of '
        'the month', category
    )
    sql = f'''
            SELECT
                u.user_id,
                mi.identity_id,
                mi.username,
                IFNULL(mi.country_id, 'xx') AS country_id,
                isc.school_id,
                IFNULL(
                    (
                        SELECT urc.classname FROM
                            User_Rank_Cutoffs urc
                        WHERE
                            urc.score <= (
                                    SELECT
                                        ur.score
                                    FROM
                                        User_Rank ur
                                    WHERE
                                        ur.user_id = u.user_id
                                )
                        ORDER BY
                            urc.percentile ASC
                        LIMIT
                            1
                    ),
                    'user-rank-unranked'
                ) AS classname
            FROM
                Identities i
            INNER JOIN
                Submissions s
            ON
                s.identity_id = i.identity_id
            INNER JOIN
                Problems p
            ON
                p.problem_id = s.problem_id
            INNER JOIN
                Users u
            ON
                u.user_id = i.user_id
            INNER JOIN
                Identities mi
            ON
                mi.identity_id = u.main_identity_id
            LEFT JOIN
                Identities_Schools isc
            ON
                isc.identity_school_id = mi.current_identity_school_id
            WHERE
                s.verdict = 'AC' AND s.type= 'normal' AND s.time >= %s AND
                s.time < %s AND p.visibility >= 1 AND p.quality_seal = 1
                -- Exclude site-admins (acl_id = 1 is SYSTEM_ACL,
                -- role_id = 1 is ADMIN_ROLE)
                -- TODO: Replace magic numbers with constants
                AND NOT EXISTS (
                    SELECT 1
                    FROM User_Roles ur
                    WHERE ur.acl_id = 1 AND ur.role_id = 1
                        AND ur.user_id = u.user_id
                )
                {last_12_coders_clause}
                {gender_clause}
            GROUP BY
                u.user_id
            -- Users are listed in the order of their first accepted run, which
            -- breaks ties between equal scores.
            ORDER BY
                MIN(s.submission_id);
            '''
    cur_readonly.execute(sql, (
        first_day_of_current_month,
        first_day_of_next_month,
        *last_12_coders,
    ))

    usernames: List[UserRank] = []
    for row in cur_readonly.fetchall():
        usernames.append(UserRank(
            user_id=row['user_id'],
            identity_id=row['identity_id'],
            username=row['username'],
            country_id=row['country_id'],
            school_id=row['school_id'],
            classname=row['classname'],
            problems_solved=0,
            score=0.0,
        ))

    return usernames


def get_eligible_problems(
    cur_readonly: mysql.connector.cursor.MySQLCursorDict,
) -> Dict[int, Problem]:
    '''Returns the list of eligible problems for coder of the month'''

    logging.info(
        'Getting the list of eligible problems for coder of the month'
    )
    sql = '''
        SELECT DISTINCT
            p.problem_id,
            p.alias,
            IFNULL(ROUND(100 / LOG(2, p.accepted+1)), 0) AS score
        FROM
            Problems p
        WHERE
            p.visibility >= 1 AND p.quality_seal = 1;
    '''
    cur_readonly.execute(sql)

    problems: Dict[int, Problem] = {}
    for row in cur_readonly.fetchall():
        problems[row['problem_id']] = Problem(
            problem_id=row['problem_id'],
            alias=row['alias'],
            score=row['score'],
        )

    return problems


def get_user_problems(
    cur_readonly: mysql.connector.cursor.MySQLCursorDict,
    user_ids: List[int],
    problem_ids: List[int],
    eligible_users: List[UserRank],
    first_day_of_current_month: datetime.date,
) -> Dict[int, UserProblems]:
    '''Returns the problems solved by each user, keyed by user id.

    The runs of all the identities of a user count together: a problem counts
    once, and only if the user's first accepted run on it, with any of their
    identities, is in the selected month.
    '''

    # Initialize a dictionary to store the problems solved and the score for
    # each user
    user_problems: Dict[int, UserProblems] = {
        user.user_id:
            {'solved': [], 'score': 0.0} for user in eligible_users}

    if not user_ids or not problem_ids:
        return user_problems

    first_day_of_next_month = get_first_day_of_next_month(
        first_day_of_current_month)

    problems_admins = get_problems_admins(cur_readonly, problem_ids)

    sql = '''
            SELECT
                i.user_id,
                s.problem_id,
                MIN(s.time) AS first_time_solved
            FROM
                Submissions s
            INNER JOIN
                Identities i ON i.identity_id = s.identity_id
            LEFT JOIN
                Problems_Forfeited pf
                ON  pf.user_id    = i.user_id
                AND pf.problem_id = s.problem_id
            WHERE
                i.user_id IN ({user_ids_str})
                AND s.problem_id  IN ({problem_ids_str})
                AND s.verdict     = 'AC'
                AND s.type        = 'normal'
                AND pf.problem_id IS NULL
            GROUP BY
                i.user_id,
                s.problem_id
            HAVING
                MIN(s.time) >= %s
                AND MIN(s.time) < %s;
    '''
    sql = sql.format(
        user_ids_str=', '.join(['%s'] * len(user_ids)),
        problem_ids_str=', '.join(['%s'] * len(problem_ids)))
    params = (
        tuple(user_ids)
        + tuple(problem_ids)
        + (first_day_of_current_month, first_day_of_next_month)
    )
    cur_readonly.execute('EXPLAIN ' + sql, params)

    logging.info("Evaluating [get_user_problems] for %d "
                 "users and %d problems",
                 len(eligible_users), len(problems_admins))

    for row in cur_readonly.fetchall():
        logging.info(
            "[get_user_problems] EXPLAIN id=%s table=%s "
            "type=%s key=%s rows=%s Extra=%s",
            row.get('id'), row.get('table'), row.get('type'), row.get(
                'key'), row.get('rows'), row.get('Extra')
        )
    cur_readonly.execute(sql, params)
    # Populate user_problems dictionary with the problems solved by each user
    for row in cur_readonly.fetchall():
        user_id = row['user_id']
        problem_id = row['problem_id']
        solved = row['first_time_solved'].date()
        assert user_id in user_problems, (
            'User %s not found in user_problems', user_id)
        # Filter the problems solved for the first time in the selected month
        if first_day_of_current_month <= solved < first_day_of_next_month:
            # Filter the problems that are not administred by the user
            if user_id not in problems_admins.get(problem_id, []):
                user_problems[user_id]['solved'].append(problem_id)

    return user_problems


def get_problems_admins(
    cur_readonly: mysql.connector.cursor.MySQLCursorDict,
    problem_ids: List[int],
) -> Dict[int, List[int]]:
    '''Get the user ids of the admins of each problem.

    A group admin counts through the user its identity is linked to, so a
    problem administered by any identity of a user is dropped for that user.
    '''

    problem_ids_str = ', '.join(['%s'] * len(problem_ids))
    cur_readonly.execute(f'''
        SELECT
            p.problem_id,
            a.owner_id AS user_id
        FROM
            Problems AS p
        INNER JOIN
            ACLs AS a ON a.acl_id = p.acl_id
        WHERE
            p.problem_id IN ({problem_ids_str})
        UNION DISTINCT
        SELECT
            p.problem_id,
            ur.user_id
        FROM
            Problems AS p
        INNER JOIN
            User_Roles ur ON ur.acl_id = p.acl_id
            AND ur.role_id = 1
        WHERE
            p.problem_id IN ({problem_ids_str})
        UNION DISTINCT
        SELECT
            p.problem_id,
            gii.user_id
        FROM
            Problems AS p
        INNER JOIN
            Group_Roles gr ON gr.acl_id = p.acl_id
            AND gr.role_id = 1
        INNER JOIN
            Groups_Identities gi ON gi.group_id = gr.group_id
        INNER JOIN
            Identities gii ON gii.identity_id = gi.identity_id
        WHERE
            p.problem_id IN ({problem_ids_str})
            AND gii.user_id IS NOT NULL
        ORDER BY
            problem_id;
    ''', tuple(problem_ids) * 3)

    problems_admins: Dict[int, List[int]] = {}

    for row in cur_readonly.fetchall():
        problem_id = row['problem_id']
        if problem_id not in problems_admins:
            problems_admins[problem_id] = []
        problems_admins[problem_id].append(row['user_id'])

    return problems_admins

# vim: tabstop=4 expandtab shiftwidth=4 softtabstop=4
