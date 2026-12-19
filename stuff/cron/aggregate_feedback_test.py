'''Unittests for the aggregate_feedback cron script.

These tests focus on ensuring that a failure while aggregating
feedback for a single problem does not prevent other problems from
being processed.
'''

import unittest
from typing import Any, List, Optional, Tuple, cast

from cron import aggregate_feedback


class _FakeCursor:
    '''Minimal cursor stub for aggregate_feedback.aggregate_feedback.'''

    def __init__(self, problem_ids: List[int]) -> None:
        self._problem_ids = problem_ids

    def execute(self, query: str, params: Any = None) -> None:
        '''Executes a fake SQL query without touching a real database.'''
        del query, params

    def fetchall(self) -> List[Tuple[int]]:
        '''Returns all fake problem_id rows for this cursor.'''
        return [(problem_id,) for problem_id in self._problem_ids]

    def __enter__(self) -> "_FakeCursor":
        return self

    def __exit__(
            self,
            exc_type: Any,
            exc_val: Any,
            exc_tb: Any) -> None:
        del exc_type, exc_val, exc_tb


class _FakeDBConnection:
    '''Minimal db connection stub used by
    aggregate_feedback.aggregate_feedback.'''

    def __init__(self, problem_ids: List[int]) -> None:
        self._problem_ids = problem_ids
        self.rollback_calls = 0
        self.conn = self

    def cursor(self) -> _FakeCursor:
        '''Creates a new fake cursor over the configured problem_ids.'''
        return _FakeCursor(self._problem_ids)

    def rollback(self) -> None:
        '''Records that a rollback was requested on the fake connection.'''
        self.rollback_calls += 1


class AggregateFeedbackTest(unittest.TestCase):
    '''Tests for aggregate_feedback.aggregate_feedback.'''

    def test_single_problem_failure_does_not_stop_others(self) -> None:
        '''One failing problem should not prevent others from updating.'''
        problem_ids = [1, 2, 3]
        failing_problem_id = 2
        dbconn = _FakeDBConnection(problem_ids)

        called_ids: List[int] = []

        def fake_fill_rank_cutoffs(dbconn_arg: Any) -> Any:
            del dbconn_arg
            return []

        def fake_get_global_averages(
                dbconn_arg: Any, rank_cutoffs_arg: Any) -> Any:
            del dbconn_arg, rank_cutoffs_arg
            return (None, None)

        def fake_aggregate_problem_feedback(
                dbconn_arg: Any,
                problem_id: int,
                rank_cutoffs_arg: Any,
                global_quality_average_arg: Any,
                global_difficulty_average_arg: Any) -> None:
            del (dbconn_arg, rank_cutoffs_arg, global_quality_average_arg,
                 global_difficulty_average_arg)
            called_ids.append(problem_id)
            if problem_id == failing_problem_id:
                raise RuntimeError('simulated failure for testing')

        original_fill_rank_cutoffs = aggregate_feedback.fill_rank_cutoffs
        original_get_global = (
            aggregate_feedback.get_global_quality_and_difficulty_average)
        original_aggregate_problem_feedback = (
            aggregate_feedback.aggregate_problem_feedback)

        aggregate_feedback.fill_rank_cutoffs = cast(
            Any, fake_fill_rank_cutoffs)
        aggregate_feedback.get_global_quality_and_difficulty_average = cast(
            Any, fake_get_global_averages)
        aggregate_feedback.aggregate_problem_feedback = cast(
            Any, fake_aggregate_problem_feedback)

        try:
            aggregate_feedback.aggregate_feedback(cast(Any, dbconn))
        finally:
            aggregate_feedback.fill_rank_cutoffs = original_fill_rank_cutoffs
            aggregate_feedback.get_global_quality_and_difficulty_average = (
                original_get_global)
            aggregate_feedback.aggregate_problem_feedback = (
                original_aggregate_problem_feedback)

        self.assertEqual(called_ids, problem_ids)
        self.assertEqual(dbconn.rollback_calls, 1)


class _FakeReviewerDBConnection:
    '''Minimal db connection stub for
    aggregate_feedback.aggregate_reviewers_feedback.'''

    def __init__(self, problem_ids: List[int]) -> None:
        self._problem_ids = problem_ids
        self.commit_calls = 0
        self.rollback_calls = 0
        self.conn = self

    def cursor(self) -> _FakeCursor:
        '''Creates a new fake cursor over the configured problem_ids.'''
        return _FakeCursor(self._problem_ids)

    def commit(self) -> None:
        '''Records that a commit was requested on the fake connection.'''
        self.commit_calls += 1

    def rollback(self) -> None:
        '''Records that a rollback was requested on the fake connection.'''
        self.rollback_calls += 1


class AggregateReviewersFeedbackTest(unittest.TestCase):
    '''Tests for aggregate_feedback.aggregate_reviewers_feedback.'''

    def test_single_problem_failure_does_not_stop_others(self) -> None:
        '''One failing problem should not prevent others from updating.'''
        problem_ids = [10, 20, 30]
        failing_problem_id = 20
        dbconn = _FakeReviewerDBConnection(problem_ids)

        called_ids: List[int] = []

        def fake_aggregate_reviewers_feedback_for_problem(
                dbconn_arg: Any,
                problem_id: int) -> None:
            del dbconn_arg
            called_ids.append(problem_id)
            if problem_id == failing_problem_id:
                raise RuntimeError('simulated failure for testing')

        original = (
            aggregate_feedback.aggregate_reviewers_feedback_for_problem)

        aggregate_feedback.aggregate_reviewers_feedback_for_problem = cast(
            Any, fake_aggregate_reviewers_feedback_for_problem)

        try:
            aggregate_feedback.aggregate_reviewers_feedback(
                cast(Any, dbconn))
        finally:
            aggregate_feedback.aggregate_reviewers_feedback_for_problem = (
                original)

        # All three problems should have been attempted.
        self.assertEqual(called_ids, problem_ids)
        # One rollback for the failing problem.
        self.assertEqual(dbconn.rollback_calls, 1)
        # Two commits for the two successful problems.
        self.assertEqual(dbconn.commit_calls, 2)


class _FakeSuggestionsCursor:
    '''Cursor stub that returns fixed (contents, user_score) rows.'''

    def __init__(self, rows: List[Tuple[str, Optional[float]]]) -> None:
        self._rows = rows

    def execute(self, query: str, params: Any = None) -> None:
        '''Executes a fake SQL query without touching a real database.'''
        del query, params

    def fetchall(self) -> List[Tuple[str, Optional[float]]]:
        '''Returns the configured suggestion rows.'''
        return self._rows

    def __enter__(self) -> "_FakeSuggestionsCursor":
        return self

    def __exit__(
            self,
            exc_type: Any,
            exc_val: Any,
            exc_tb: Any) -> None:
        del exc_type, exc_val, exc_tb


class _FakeSuggestionsDBConnection:
    '''Db connection stub whose cursors return fixed suggestion rows.'''

    def __init__(self, rows: List[Tuple[str, Optional[float]]]) -> None:
        self._rows = rows

    def cursor(self) -> _FakeSuggestionsCursor:
        '''Creates a new fake cursor over the configured rows.'''
        return _FakeSuggestionsCursor(self._rows)


# Rows with malformed votes, as they can be stored when the API receives
# non-integer JSON values. Only the first row is valid.
_MALFORMED_SUGGESTION_ROWS: List[Tuple[str, Optional[float]]] = [
    ('{"quality": 4, "difficulty": 2}', None),
    ('{"quality": "3", "difficulty": "1"}', None),
    ('{"quality": 2.5, "difficulty": 3.5}', None),
    ('{"quality": true, "difficulty": false}', None),
    ('{"quality": 7, "difficulty": -1}', None),
    ('{"quality": null, "difficulty": null}', None),
]


class MalformedVotesTest(unittest.TestCase):
    '''Malformed quality/difficulty votes must be skipped, not crash.'''

    def test_global_average_skips_malformed_votes(self) -> None:
        '''The global average only counts integer votes in range.'''
        dbconn = _FakeSuggestionsDBConnection(_MALFORMED_SUGGESTION_ROWS)

        quality, difficulty = (
            aggregate_feedback.get_global_quality_and_difficulty_average(
                cast(Any, dbconn), []))

        self.assertEqual(quality, 4.0)
        self.assertEqual(difficulty, 2.0)

    def test_problem_aggregates_skip_malformed_votes(self) -> None:
        '''Per-problem votes only count integer votes in range.'''
        dbconn = _FakeSuggestionsDBConnection(_MALFORMED_SUGGESTION_ROWS)

        quality_votes, difficulty_votes, _, _ = (
            aggregate_feedback.get_problem_aggregates(
                cast(Any, dbconn), 1, []))

        self.assertEqual([v.count for v in quality_votes], [0, 0, 0, 0, 1])
        self.assertEqual([v.count for v in difficulty_votes],
                         [0, 0, 1, 0, 0])


if __name__ == '__main__':
    unittest.main()
