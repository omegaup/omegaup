#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Compiles translation .lang templates into typescript and json assets."""

import os
import sys

# Ensure we can import stuff/i18n_linter.py
# The repository root is the parent directory of 'stuff'
REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, REPO_ROOT)

# Ensure the working directory is set to the repository root
os.chdir(REPO_ROOT)


def _report_missing_dependency(module_name: str) -> None:
    """Prints setup instructions for a missing Python dependency."""
    print(f'Missing Python dependency: {module_name}', file=sys.stderr)
    print('', file=sys.stderr)
    print('Create the local Python environment with:', file=sys.stderr)
    print('  python3 -m venv stuff/venv', file=sys.stderr)
    print(
        '  ./stuff/venv/bin/python3 -m pip install '
        '-r stuff/i18n_requirements.txt',
        file=sys.stderr,
    )


try:
    from omegaup_hook_tools import linters
except ModuleNotFoundError as missing_dep:
    _report_missing_dependency(missing_dep.name or str(missing_dep))
    sys.exit(1)

# pylint: disable=wrong-import-position
from stuff.i18n_linter import I18nLinter


def _report_linter_exception(exc: linters.LinterException) -> None:
    """Prints formatted diagnostics for a LinterException to stderr."""
    print(exc.message, file=sys.stderr)
    for diagnostic in exc.diagnostics:
        location = diagnostic.filename
        if diagnostic.lineno is not None:
            location = f'{location}:{diagnostic.lineno}'
            if diagnostic.col is not None:
                location = f'{location}:{diagnostic.col}'
        print(f'{location}: {diagnostic.message}', file=sys.stderr)
        if diagnostic.line is not None:
            print(f'  {diagnostic.line}', file=sys.stderr)


def main() -> int:
    """Main compilation entrypoint."""
    linter = I18nLinter()

    def contents_callback(filename: str) -> bytes:
        try:
            with open(filename, 'rb') as f:
                return f.read()
        except FileNotFoundError:
            return b''

    # run_all returns linters.MultipleResults
    try:
        results = linter.run_all([], contents_callback)
    except linters.LinterException as exc:
        _report_linter_exception(exc)
        return 1

    if not results.new_contents:
        print('All translation files are up to date.')
        return 0

    # Write the generated contents back
    for filename, content in results.new_contents.items():
        print(f'Writing {filename}...')
        with open(filename, 'wb') as f:
            f.write(content)

    return 0


if __name__ == '__main__':
    sys.exit(main())
