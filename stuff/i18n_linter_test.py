#!/usr/bin/env python3
'''Regression tests for the i18n linter.'''

import unittest
from collections import defaultdict

from omegaup_hook_tools import linters

from i18n_linter import I18nLinter


class I18nLinterTest(unittest.TestCase):
    '''Tests for translation file diagnostics.'''

    def test_invalid_utf8(self) -> None:
        '''Report the offending bytes even after a valid line or file.'''
        good = b'good_key = "hello"\n'
        bad = b'bad_key = "caf\xe9"\n'
        en = 'frontend/templates/en.lang'
        es = 'frontend/templates/es.lang'
        for files, filename, lineno in (
                ({en: bad}, en, 1),
                ({en: good + bad}, en, 2),
                ({en: good, es: bad}, es, 1),
        ):
            with self.subTest(filename=filename, lineno=lineno):
                with self.assertRaises(linters.LinterException) as caught:
                    # pylint: disable=protected-access
                    I18nLinter()._get_translated_strings(
                        defaultdict(bytes, files).__getitem__)

                error = caught.exception
                self.assertEqual(error.message, 'Invalid i18n files')
                self.assertFalse(error.fixable)
                self.assertEqual(len(error.diagnostics), 1)
                diagnostic = error.diagnostics[0]
                self.assertEqual(diagnostic.filename, filename)
                self.assertEqual(diagnostic.lineno, lineno)
                self.assertEqual(diagnostic.line, 'bad_key = "caf\ufffd"')


if __name__ == '__main__':
    unittest.main()
