#!/usr/bin/env python3
'''Unit tests for placeholder validation and autofixes in i18n_linter.'''

import json
import os
from pathlib import Path
from typing import Dict, Mapping, Optional

import pytest
from omegaup_hook_tools import linters

from i18n_linter import I18nLinter


def _make_linter(
    monkeypatch: pytest.MonkeyPatch,
    badges_dir: Path,
) -> I18nLinter:
    monkeypatch.setattr(I18nLinter, '_BADGES_PATH', str(badges_dir))
    return I18nLinter()


def _lang_bytes(entries: Mapping[str, str]) -> bytes:
    lines = []
    for key in sorted(entries):
        escaped = entries[key].replace('"', r'\"')
        lines.append(f'{key} = "{escaped}"\n')
    return ''.join(lines).encode('utf-8')


def _run_expecting_failure(
    linter: I18nLinter,
    callback: linters.ContentsCallback,
) -> linters.LinterException:
    try:
        linter.run_all([], callback)
    except linters.LinterException as exc:
        return exc
    raise AssertionError('Expected linters.LinterException to be raised')


def _make_contents_callback(
    en_entries: Mapping[str, str],
    es_entries: Mapping[str, str],
    pt_entries: Mapping[str, str],
    extra_files: Optional[Mapping[str, bytes]] = None,
) -> linters.ContentsCallback:
    all_strings: Dict[str, Dict[str, str]] = {}
    for key in en_entries:
        # pylint: disable=protected-access
        pseudo_value = I18nLinter._pseudoloc(en_entries[key])
        all_strings[key] = {
            'en': en_entries[key],
            'es': es_entries[key],
            'pt': pt_entries[key],
            'pseudo': pseudo_value,
        }
    if 'locale' in all_strings:
        all_strings['locale']['pseudo'] = 'pseudo'

    # pylint: disable=protected-access
    pseudo_lang = I18nLinter._generate_sorted('pseudo', all_strings)
    files: Dict[str, bytes] = {
        'frontend/templates/en.lang': _lang_bytes(en_entries),
        'frontend/templates/es.lang': _lang_bytes(es_entries),
        'frontend/templates/pt.lang': _lang_bytes(pt_entries),
        'frontend/templates/pseudo.lang': pseudo_lang.encode('utf-8'),
    }
    for lang in ('en', 'es', 'pt', 'pseudo'):
        # pylint: disable=protected-access
        ts_src = I18nLinter._generate_typescript(lang, all_strings)
        json_src = I18nLinter._generate_json(lang, all_strings)
        files[f'frontend/www/js/omegaup/lang.{lang}.ts'] = ts_src.encode(
            'utf-8')
        files[f'frontend/www/js/omegaup/lang.{lang}.json'] = json_src.encode(
            'utf-8')
    if extra_files:
        files.update(extra_files)

    def _callback(path: str) -> bytes:
        return files[path]

    return _callback


def test_real_repository_translations_pass() -> None:
    '''Current repository .lang and badge files pass placeholder checks.'''
    def _read_repo_file(path: str) -> bytes:
        with open(path, 'rb') as f:
            return f.read()

    results = I18nLinter().run_all([], _read_repo_file)
    assert results.new_contents == {}
    assert results.original_contents == {}


def test_valid_reordered_repeated_and_literal_percent_pass(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    '''Reordered placeholders, repeated counts, and literal % signs pass.'''
    badges_dir = tmp_path / 'badges'
    badges_dir.mkdir()
    linter = _make_linter(monkeypatch, badges_dir)
    callback = _make_contents_callback(
        en_entries={
            'dateLimit': 'Max %(upper_bound!timestamp) for %(user)',
            'progressTip': (
                '%(progress)% of 60% and %20 for %(name) and %(name)'
            ),
            'reordered': '%(first) then %(second)',
        },
        es_entries={
            'dateLimit': 'Para %(user) hasta %(upper_bound!timestamp)',
            'progressTip': '%(name) %(progress)% de 60% y %20 con %(name)',
            'reordered': '%(second) despues de %(first)',
        },
        pt_entries={
            'dateLimit': 'Ate %(upper_bound!timestamp) para %(user)',
            'progressTip': '%(name) e %(name) com %(progress)% de 60% e %20',
            'reordered': '%(second) apos %(first)',
        },
    )

    results = linter.run_all([], callback)
    assert results.new_contents == {}


def test_reports_missing_unexpected_and_repeated_placeholders(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    '''Missing, unexpected, and repeated placeholders include line and key.'''
    badges_dir = tmp_path / 'badges'
    badges_dir.mkdir()
    linter = _make_linter(monkeypatch, badges_dir)
    callback = _make_contents_callback(
        en_entries={
            'alphaMissing': 'Hello %(user) in %(group)',
            'betaUnexpected': 'Hello %(user)',
            'gammaRepeated': 'Hello %(user)',
        },
        es_entries={
            'alphaMissing': 'Hola %(user)',
            'betaUnexpected': 'Hola %(user) %(extra)',
            'gammaRepeated': 'Hola %(user) %(user)',
        },
        pt_entries={
            'alphaMissing': 'Ola %(user) em %(group)',
            'betaUnexpected': 'Ola %(user)',
            'gammaRepeated': 'Ola %(user)',
        },
    )

    exc = _run_expecting_failure(linter, callback)
    assert not exc.fixable
    diagnostics = exc.diagnostics
    assert len(diagnostics) == 3

    missing_diag, unexpected_diag, repeated_diag = diagnostics
    assert missing_diag.filename == 'frontend/templates/es.lang'
    assert missing_diag.lineno == 1
    assert missing_diag.line == 'alphaMissing = "Hola %(user)"'
    assert 'alphaMissing' in missing_diag.message
    assert 'missing [%(group)]' in missing_diag.message

    assert unexpected_diag.filename == 'frontend/templates/es.lang'
    assert unexpected_diag.lineno == 2
    assert 'betaUnexpected' in unexpected_diag.message
    assert 'unexpected [%(extra)]' in unexpected_diag.message

    assert repeated_diag.filename == 'frontend/templates/es.lang'
    assert repeated_diag.lineno == 3
    assert 'gammaRepeated' in repeated_diag.message
    assert 'repeated [%(user) (expected 1, got 2)]' in repeated_diag.message


@pytest.mark.parametrize(
    'broken_value',
    [
        'Hola %(user',
        'Hola %()',
        'Hola %( )',
        'Hola %( user )',
        'Hola % (unknown)',
    ],
)
def test_reports_malformed_placeholders_with_file_line_and_key(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
    broken_value: str,
) -> None:
    '''Malformed placeholder sequences fail with file, line, and key.'''
    badges_dir = tmp_path / 'badges'
    badges_dir.mkdir()
    linter = _make_linter(monkeypatch, badges_dir)
    callback = _make_contents_callback(
        en_entries={'greeting': 'Hello %(user)'},
        es_entries={'greeting': 'Hola %(user)'},
        pt_entries={'greeting': broken_value},
    )

    exc = _run_expecting_failure(linter, callback)
    assert not exc.fixable
    assert len(exc.diagnostics) == 1
    diag = exc.diagnostics[0]
    assert diag.filename == 'frontend/templates/pt.lang'
    assert diag.lineno == 1
    assert diag.line == f'greeting = "{broken_value}"'
    assert 'greeting' in diag.message
    assert 'Malformed placeholder(s)' in diag.message


def test_reports_malformed_placeholder_in_english_source(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    '''Malformed placeholders in en.lang are reported directly on en.lang.'''
    badges_dir = tmp_path / 'badges'
    badges_dir.mkdir()
    linter = _make_linter(monkeypatch, badges_dir)
    callback = _make_contents_callback(
        en_entries={'brokenEn': 'Hello %(user'},
        es_entries={'brokenEn': 'Hola %(user)'},
        pt_entries={'brokenEn': 'Ola %(user)'},
    )

    exc = _run_expecting_failure(linter, callback)
    assert not exc.fixable
    assert len(exc.diagnostics) == 1
    diag = exc.diagnostics[0]
    assert diag.filename == 'frontend/templates/en.lang'
    assert diag.lineno == 1
    assert 'brokenEn' in diag.message


def test_reports_badge_localization_json_errors(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    '''Badge JSON errors identify the JSON file, locale, key, and field.'''
    badges_dir = tmp_path / 'badges'
    badge_path = badges_dir / 'testBadge'
    badge_path.mkdir(parents=True)
    json_relpath = os.path.join(
        str(badges_dir),
        'testBadge',
        'localizations.json',
    )
    badge_json = json.dumps({
        'en': {
            'name': 'Solved %(count) problems',
            'description': 'Awarded after %(days) days',
        },
        'es': {
            'name': 'Resolvio % (count) problemas',
            'description': 'Otorgado despues de %(days) dias',
        },
        'pt': {
            'name': 'Resolveu %(count) problemas',
            'description': 'Concedido sem marcador',
        },
    }).encode('utf-8')

    linter = _make_linter(monkeypatch, badges_dir)
    callback = _make_contents_callback(
        en_entries={'baseKey': 'Ok'},
        es_entries={'baseKey': 'Ok'},
        pt_entries={'baseKey': 'Ok'},
        extra_files={json_relpath: badge_json},
    )

    exc = _run_expecting_failure(linter, callback)
    assert not exc.fixable
    diagnostics = exc.diagnostics
    assert len(diagnostics) == 2

    name_diag, desc_diag = sorted(
        diagnostics,
        key=lambda d: str(d.message),
    )
    assert name_diag.filename == json_relpath
    assert name_diag.lineno is None
    assert "locale 'es'" in name_diag.message
    assert "field 'name'" in name_diag.message
    assert 'badge_testBadge_name' in name_diag.message

    assert desc_diag.filename == json_relpath
    assert desc_diag.lineno is None
    assert "locale 'pt'" in desc_diag.message
    assert "field 'description'" in desc_diag.message
    assert 'badge_testBadge_description' in desc_diag.message


def test_autofixes_whitespace_and_single_target_case_mismatch(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    '''Safe autofixes fix % (name) typos and unambiguous case mismatches.'''
    badges_dir = tmp_path / 'badges'
    badges_dir.mkdir()
    linter = _make_linter(monkeypatch, badges_dir)
    callback = _make_contents_callback(
        en_entries={
            'whitespaceTypo': 'Hello %(user)',
            'caseMismatch': 'Hello %(userName) from %(City)',
        },
        es_entries={
            'whitespaceTypo': 'Hola % (user)',
            'caseMismatch': 'Hola %(username) de %(city)',
        },
        pt_entries={
            'whitespaceTypo': 'Ola % (USER)',
            'caseMismatch': 'Ola %(UserName) de %(City)',
        },
    )

    results = linter.run_all([], callback)
    assert 'frontend/templates/es.lang' in results.new_contents
    assert 'frontend/templates/pt.lang' in results.new_contents
    assert 'frontend/templates/en.lang' not in results.new_contents

    es_text = results.new_contents['frontend/templates/es.lang'].decode(
        'utf-8')
    assert 'whitespaceTypo = "Hola %(user)"' in es_text
    assert 'caseMismatch = "Hola %(userName) de %(City)"' in es_text

    pt_text = results.new_contents['frontend/templates/pt.lang'].decode(
        'utf-8')
    assert 'whitespaceTypo = "Ola %(user)"' in pt_text
    assert 'caseMismatch = "Ola %(userName) de %(City)"' in pt_text

    es_json = json.loads(
        results.new_contents['frontend/www/js/omegaup/lang.es.json'].decode(
            'utf-8'))
    assert es_json['whitespaceTypo'] == 'Hola %(user)'
    assert es_json['caseMismatch'] == 'Hola %(userName) de %(City)'


def test_ambiguous_and_count_breaking_cases_not_autofixed(
    monkeypatch: pytest.MonkeyPatch,
    tmp_path: Path,
) -> None:
    '''Ambiguous targets and count-breaking rewrites require manual review.'''
    badges_dir = tmp_path / 'badges'
    badges_dir.mkdir()
    linter = _make_linter(monkeypatch, badges_dir)
    callback = _make_contents_callback(
        en_entries={
            'ambiguousTarget': 'Compare %(user) and %(User)',
            'wouldDuplicate': 'Hello %(name)',
        },
        es_entries={
            'ambiguousTarget': 'Comparar %(USER) y %(user)',
            'wouldDuplicate': 'Hola %(name) y %(Name)',
        },
        pt_entries={
            'ambiguousTarget': 'Comparar %(user) e %(User)',
            'wouldDuplicate': 'Ola %(name)',
        },
    )

    exc = _run_expecting_failure(linter, callback)
    assert not exc.fixable
    diagnostics = exc.diagnostics
    assert len(diagnostics) == 2

    ambig_diag, dup_diag = diagnostics
    assert 'ambiguousTarget' in ambig_diag.message
    expected_ambig_line = (
        'ambiguousTarget = "Comparar %(USER) y %(user)"'
    )
    assert ambig_diag.line == expected_ambig_line

    assert 'wouldDuplicate' in dup_diag.message
    expected_dup_line = 'wouldDuplicate = "Hola %(name) y %(Name)"'
    assert dup_diag.line == expected_dup_line
