'''Unit tests for `aggregate_feedback.py`.'''
import sqlite3
import unittest
from typing import Any, List, Tuple, cast

from cron import aggregate_feedback
from cron.tests.fixtures import mock_cursor
from cron.tests.fixtures import sample_data


class BayesianAverageTest(unittest.TestCase):
    '''Tests for `aggregate_feedback.bayesian_average`.'''

    def test_returns_none_when_prior_is_none(self) -> None:
        '''With no global prior, no per-problem average can be produced.'''
        votes = sample_data.make_quality_votes([0, 0, 0, 0, 20])
        self.assertIsNone(aggregate_feedback.bayesian_average(None, votes))

    def test_returns_none_when_weighted_n_below_confidence(self) -> None:
        '''Below CONFIDENCE (10) the sample is not yet trusted.'''
        votes = sample_data.make_quality_votes([0, 0, 5, 0, 0])
        self.assertIsNone(
            aggregate_feedback.bayesian_average(3.0, votes))

    def test_returns_value_when_weighted_n_at_confidence(self) -> None:
        '''At exactly CONFIDENCE the function returns a number.'''
        votes = sample_data.make_quality_votes([0, 0, 10, 0, 0])
        result = aggregate_feedback.bayesian_average(3.0, votes)
        self.assertIsNotNone(result)
        assert result is not None
        self.assertAlmostEqual(result, 2.5)

    def test_returns_value_when_weighted_n_above_confidence(self) -> None:
        '''Large sample dominates the prior. Result converges to 230/60.'''
        votes = sample_data.make_quality_votes([0, 0, 0, 0, 50])
        result = aggregate_feedback.bayesian_average(3.0, votes)
        self.assertIsNotNone(result)
        assert result is not None
        self.assertAlmostEqual(result, 230.0 / 60.0)

    def test_returns_value_when_apriori_is_zero(self) -> None:
        '''A 0.0 prior is a valid value, not a missing one.'''
        votes = sample_data.make_quality_votes([0, 0, 10, 0, 0])
        result = aggregate_feedback.bayesian_average(0.0, votes)
        self.assertIsNotNone(result)
        assert result is not None
        self.assertAlmostEqual(result, 1.0)

    def test_returns_none_when_all_zero_votes(self) -> None:
        '''No votes equals below-confidence; return None.'''
        votes = sample_data.make_quality_votes([0, 0, 0, 0, 0])
        self.assertIsNone(
            aggregate_feedback.bayesian_average(3.0, votes))

    def test_handles_extreme_weighted_sum(self) -> None:
        '''Asymptotically the result stays bounded by the top score (4).'''
        votes = sample_data.make_quality_votes([0, 0, 0, 0, 10_000])
        result = aggregate_feedback.bayesian_average(3.0, votes)
        self.assertIsNotNone(result)
        assert result is not None
        self.assertGreater(result, 3.99)
        self.assertLess(result, 4.0)


class GetWeightingFactorTest(unittest.TestCase):
    '''Tests for `aggregate_feedback.get_weighting_factor`.'''

    def test_returns_unranked_when_score_is_none(self) -> None:
        '''A user with no score falls back to the unranked weight.'''
        result = aggregate_feedback.get_weighting_factor(
            None,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.WEIGHTING_FACTORS['user-rank-unranked'],
        )

    def test_score_below_all_cutoffs_returns_unranked(self) -> None:
        '''A score under every cutoff falls through to the unranked weight.'''
        result = aggregate_feedback.get_weighting_factor(
            -1.0,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.WEIGHTING_FACTORS['user-rank-unranked'],
        )

    def test_international_master_threshold(self) -> None:
        '''Score above the international master cutoff returns that weight.'''
        result = aggregate_feedback.get_weighting_factor(
            2000.0,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.WEIGHTING_FACTORS[
                'user-rank-international-master'],
        )

    def test_master_threshold(self) -> None:
        '''Score above the master cutoff returns the master weight.'''
        result = aggregate_feedback.get_weighting_factor(
            1600.0,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.WEIGHTING_FACTORS['user-rank-master'],
        )

    def test_expert_threshold(self) -> None:
        '''Score above the expert cutoff returns the expert weight.'''
        result = aggregate_feedback.get_weighting_factor(
            1200.0,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.WEIGHTING_FACTORS['user-rank-expert'],
        )

    def test_specialist_threshold(self) -> None:
        '''Score above the specialist cutoff returns the specialist weight.'''
        result = aggregate_feedback.get_weighting_factor(
            900.0,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.WEIGHTING_FACTORS['user-rank-specialist'],
        )

    def test_beginner_threshold(self) -> None:
        '''Score above the beginner cutoff returns the beginner weight.'''
        result = aggregate_feedback.get_weighting_factor(
            600.0,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.WEIGHTING_FACTORS['user-rank-beginner'],
        )

    def test_score_exactly_at_cutoff_boundary(self) -> None:
        '''Score equal to a cutoff still qualifies (the predicate is `<=`).'''
        result = aggregate_feedback.get_weighting_factor(
            1100.0,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.WEIGHTING_FACTORS['user-rank-expert'],
        )

    def test_before_ac_weighting_factors_table(self) -> None:
        '''Sanity check the same lookup works against the before-AC table.'''
        result = aggregate_feedback.get_weighting_factor(
            2000.0,
            sample_data.SAMPLE_RANK_CUTOFFS,
            aggregate_feedback.BEFORE_AC_WEIGHTING_FACTORS,
        )
        self.assertEqual(
            result,
            aggregate_feedback.BEFORE_AC_WEIGHTING_FACTORS[
                'user-rank-international-master'],
        )


class GetMostVotedTagsTest(unittest.TestCase):
    '''Tests for `aggregate_feedback.get_most_voted_tags`.'''

    def test_returns_none_below_min_points(self) -> None:
        '''Below MIN_POINTS the function should not commit to any tags.'''
        result = aggregate_feedback.get_most_voted_tags(
            {'math': 5.0}, 5)
        self.assertIsNone(result)

    def test_single_dominant_tag_is_returned(self) -> None:
        '''When one tag dominates, only that tag is kept.'''
        result = aggregate_feedback.get_most_voted_tags(
            sample_data.SAMPLE_TAG_VOTES_SINGLE_DOMINANT,
            21,
        )
        self.assertIsNotNone(result)
        assert result is not None
        self.assertEqual(list(result), ['math'])

    def test_at_min_proportion_keeps_both_tags(self) -> None:
        '''A tag exactly at 0.25 of the maximum survives because of `>=`.'''
        result = aggregate_feedback.get_most_voted_tags(
            sample_data.SAMPLE_TAG_VOTES_AT_MIN_PROPORTION,
            25,
        )
        self.assertIsNotNone(result)
        assert result is not None
        self.assertEqual(set(result), {'math', 'graph-theory'})

    def test_returns_none_when_more_than_max_topics_match(self) -> None:
        '''If too many tags qualify, return None to avoid noisy tagging.'''
        result = aggregate_feedback.get_most_voted_tags(
            sample_data.SAMPLE_TAG_VOTES_EXCEED_LIMIT,
            50,
        )
        self.assertIsNone(result)

    def test_empty_votes_returns_none(self) -> None:
        '''An empty vote map yields no tags instead of crashing on max().'''
        result = aggregate_feedback.get_most_voted_tags(
            {}, aggregate_feedback.MIN_POINTS)
        self.assertIsNone(result)


class ReplaceVotedTagsTest(unittest.TestCase):
    '''Tests for `aggregate_feedback.replace_voted_tags`.'''

    def test_commits_and_restores_get_warnings(self) -> None:
        '''The delete and insert both run, then the flag is put back.'''
        cur = mock_cursor.MockCursor()
        dbconn = mock_cursor.MockConnection(cur)
        aggregate_feedback.replace_voted_tags(
            cast(Any, dbconn), 7, ['math', 'greedy'])
        self.assertEqual(len(cur.calls), 2)
        self.assertEqual(dbconn.commits, 1)
        self.assertEqual(dbconn.rollbacks, 0)
        self.assertFalse(dbconn.get_warnings)

    def test_logs_unexpected_warning(self) -> None:
        '''A warning that is not a duplicate entry is logged, not swallowed.'''
        cur = mock_cursor.MockCursor(
            warnings=[('Warning', 1264, 'out of range')])
        dbconn = mock_cursor.MockConnection(cur)
        with self.assertLogs(level='WARNING') as logs:
            aggregate_feedback.replace_voted_tags(
                cast(Any, dbconn), 7, ['math'])
        self.assertIn('out of range', logs.output[0])
        self.assertEqual(dbconn.commits, 1)


class LatestSuggestionQueriesTest(unittest.TestCase):
    '''Runs the suggestion queries against an in-memory SQLite database.'''

    def setUp(self) -> None:
        self.conn = sqlite3.connect(':memory:')
        self.conn.executescript('''
            CREATE TABLE QualityNominations (
                qualitynomination_id INTEGER PRIMARY KEY,
                user_id INTEGER,
                problem_id INTEGER,
                nomination TEXT,
                contents TEXT);
            CREATE TABLE User_Rank (user_id INTEGER, score REAL);
            INSERT INTO User_Rank VALUES (1, 50.0);
        ''')
        self.addCleanup(self.conn.close)

    def _add(self, nomination_id: int, nomination: str, contents: str) -> None:
        self.conn.execute(
            'INSERT INTO QualityNominations VALUES (?, 1, 7, ?, ?)',
            (nomination_id, nomination, contents))

    def _run(self, query: str, params: Any) -> Any:
        return self.conn.execute(query.replace('%s', '?'), params).fetchall()

    def test_later_demotion_keeps_the_suggestion(self) -> None:
        '''A demotion filed after the suggestion does not hide it.'''
        self._add(1, 'suggestion', '{"quality": 4}')
        self._add(2, 'demotion', '{"reason": "offensive"}')
        expected = [('{"quality": 4}', 50.0)]
        self.assertEqual(
            self._run(aggregate_feedback.GET_ALL_SCORES_AND_SUGGESTIONS,
                      (0,)), expected)
        self.assertEqual(
            self._run(aggregate_feedback.GET_PROBLEM_SCORES_AND_SUGGESTIONS,
                      (0, 7)), expected)

    def test_only_the_latest_suggestion_counts(self) -> None:
        '''An older suggestion from the same user is still replaced.'''
        self._add(1, 'suggestion', '{"quality": 1}')
        self._add(2, 'suggestion', '{"quality": 4}')
        self._add(3, 'quality_tag', '{"tag": "x"}')
        expected = [('{"quality": 4}', 50.0)]
        self.assertEqual(
            self._run(aggregate_feedback.GET_ALL_SCORES_AND_SUGGESTIONS,
                      (0,)), expected)
        self.assertEqual(
            self._run(aggregate_feedback.GET_PROBLEM_SCORES_AND_SUGGESTIONS,
                      (0, 7)), expected)


class UpdateProblemOfTheWeekTest(unittest.TestCase):
    '''Tests for `aggregate_feedback.update_problem_of_the_week`.'''

    @staticmethod
    def _chosen_problem(rows: List[Tuple[int, int, str]]) -> Any:
        '''Run the selection over `rows` and return the inserted problem.'''
        cur = mock_cursor.MockCursor([
            ('SELECT COUNT(*) FROM `Problem_Of_The_Week`', [(0,)]),
            ('FROM `QualityNominations` AS qn', rows),
        ])
        dbconn = mock_cursor.MockConnection(cur)
        aggregate_feedback.update_problem_of_the_week(
            cast(Any, dbconn), 'easy')
        inserts = [params for sql, params in cur.calls
                   if 'INSERT INTO `Problem_Of_The_Week`' in sql]
        assert len(inserts) == 1
        return inserts[0][0]

    def test_counts_each_user_once_per_problem(self) -> None:
        '''A user who rates a problem before and after solving it counts
        once, so two users rating another problem outweigh them.'''
        rows = [
            (1, 10, '{"quality": 4, "before_ac": true}'),
            (2, 20, '{"quality": 3}'),
            (1, 10, '{"quality": 4}'),
            (2, 30, '{"quality": 3}'),
        ]
        self.assertEqual(self._chosen_problem(rows), 2)

    def test_uses_latest_suggestion_of_each_user(self) -> None:
        '''A newer suggestion from the same user replaces the older one.'''
        rows = [
            (1, 10, '{"quality": 4}'),
            (2, 20, '{"quality": 2}'),
            (1, 10, '{"quality": 1}'),
        ]
        self.assertEqual(self._chosen_problem(rows), 2)


if __name__ == '__main__':
    unittest.main()
