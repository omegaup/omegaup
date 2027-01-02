'''Unit tests for i18n_linter.'''

import os
import sys
from typing import Callable, Dict
import unittest

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from omegaup_hook_tools import linters  # noqa: E402
import i18n_linter  # noqa: E402


def _make_contents_callback(
    files: Dict[str, bytes],
) -> Callable[[str], bytes]:
    '''Returns an in-memory contents callback keyed by filename.'''

    def _contents(filename: str) -> bytes:
        if filename in files:
            return files[filename]
        return files.get(os.path.basename(filename), b'')

    return _contents


class I18nLinterTest(unittest.TestCase):
    '''Tests for I18nLinter._get_translated_strings.'''

    def setUp(self) -> None:
        self.linter = i18n_linter.I18nLinter()

    def _get_strings(
        self,
        files: Dict[str, bytes],
    ) -> Dict[str, Dict[str, str]]:
        # pylint: disable=protected-access
        return self.linter._get_translated_strings(
            _make_contents_callback(files)
        )

    def _assert_single_diagnostic(
        self,
        files: Dict[str, bytes],
        *,
        expected_filename_suffix: str,
        expected_lineno: int,
        expected_line: str,
        expected_message_fragment: str = '',
    ) -> None:
        with self.assertRaises(linters.LinterException) as ctx:
            self._get_strings(files)

        self.assertEqual(len(ctx.exception.diagnostics), 1)
        diagnostic = ctx.exception.diagnostics[0]
        self.assertTrue(
            diagnostic.filename.endswith(expected_filename_suffix),
            msg=f'Unexpected filename: {diagnostic.filename}',
        )
        self.assertEqual(diagnostic.lineno, expected_lineno)
        self.assertEqual(diagnostic.line, expected_line)
        if expected_message_fragment:
            self.assertIn(expected_message_fragment, diagnostic.message)

    def test_valid_lang_files(self) -> None:
        '''Valid .lang files return parsed translations excluding badges.'''
        result = self._get_strings({
            'en.lang': b'greeting = "Hello"\nbadge_hidden = "Ignore"\n',
            'es.lang': b'greeting = "Hola"\n',
        })
        self.assertEqual(
            result,
            {'greeting': {'en': 'Hello', 'es': 'Hola'}},
        )

    def test_malformed_line_reports_diagnostic(self) -> None:
        '''Malformed syntax lines still report their stripped text.'''
        self._assert_single_diagnostic(
            {'en.lang': b'broken_line_without_equals\n'},
            expected_filename_suffix='/en.lang',
            expected_lineno=1,
            expected_line='broken_line_without_equals',
        )

    def test_invalid_utf8_on_first_line(self) -> None:
        '''Invalid UTF-8 on line 1 reports a diagnostic cleanly.'''
        self._assert_single_diagnostic(
            {'en.lang': b'bad_key = "caf\xe9"\n'},
            expected_filename_suffix='/en.lang',
            expected_lineno=1,
            expected_line='bad_key = "caf\ufffd"',
            expected_message_fragment="can't decode byte 0xe9",
        )

    def test_invalid_utf8_on_subsequent_line_uses_own_line(self) -> None:
        '''Invalid UTF-8 on a later line does not reuse previous row.'''
        self._assert_single_diagnostic(
            {'en.lang': b'good_key = "hello"\nbad_key = "caf\xe9"\n'},
            expected_filename_suffix='/en.lang',
            expected_lineno=2,
            expected_line='bad_key = "caf\ufffd"',
            expected_message_fragment="can't decode byte 0xe9",
        )

    def test_invalid_utf8_across_files_does_not_leak_previous_row(
        self,
    ) -> None:
        '''Invalid UTF-8 in a later file does not leak prior file text.'''
        self._assert_single_diagnostic(
            {
                'en.lang': b'good_key = "hello"\n',
                'es.lang': b'bad_key = "caf\xe9"\n',
            },
            expected_filename_suffix='/es.lang',
            expected_lineno=1,
            expected_line='bad_key = "caf\ufffd"',
            expected_message_fragment="can't decode byte 0xe9",
        )


if __name__ == '__main__':
    unittest.main()
