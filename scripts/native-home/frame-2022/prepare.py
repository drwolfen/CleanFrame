"""Prepare owner-configured 2022 LS03B native Home helper source. No SDK or TV connection."""
import argparse
import json
import re
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[3]
SOURCE = Path(__file__).resolve().parent
NATIVE = SOURCE.parent
PROFILE = 'ls03b-1720.7'
FIRMWARE = 'T-PTMDEUC-1720.7'
TARGET = 'nClrkHome1.FrameHome'
PACKAGE_DIR = '/opt/usr/apps/nClrkHome1'
REFERENCE_FIRMWARE = 'T-PTMDUABC-0090-2130.0'


def identity(value):
    if not isinstance(value, dict) or set(value) != {'package_id', 'app_id'}:
        raise ValueError('Each identity needs package_id and app_id.')
    package, app = value['package_id'], value['app_id']
    if not isinstance(package, str) or not re.fullmatch(r'[A-Za-z0-9]{10}', package):
        raise ValueError('Use a ten-character SDK-generated package identity.')
    if not isinstance(app, str) or not re.fullmatch(re.escape(package) + r'\.[A-Za-z0-9_-]{1,52}', app):
        raise ValueError('The application identity must belong to its package.')
    return package, app


def validate(config):
    if not isinstance(config, dict) or set(config) != {'profile', 'firmware', 'model', 'launcher'}:
        raise ValueError('Use only profile, firmware, model, and launcher; keep signing secrets elsewhere.')
    if config['profile'] != PROFILE or config['firmware'] != FIRMWARE:
        raise ValueError('This source covers only the reviewed LS03B / T-PTMDEUC-1720.7 profile.')
    if not isinstance(config['model'], str) or not re.fullmatch(r'[A-Z0-9]{5,32}', config['model']):
        raise ValueError('Use the TV model name shown by the TV, for example QE65LS03BAUXXH.')
    identity(config['launcher'])


def project():
    root = ET.Element('Project', Sdk='Microsoft.NET.Sdk')
    group = ET.SubElement(root, 'PropertyGroup')
    for key, value in {'AssemblyName': 'CleanFrameHomeControl', 'TargetFramework': 'netcoreapp3.1',
                       'RollForward': 'Major', 'OutputType': 'Exe', 'UseAppHost': 'false',
                       'EnableDefaultCompileItems': 'false'}.items():
        ET.SubElement(group, key).text = value
    items = ET.SubElement(root, 'ItemGroup')
    ET.SubElement(items, 'Compile', Include='Control.cs')
    return ET.tostring(root, encoding='utf-8', xml_declaration=True)


def prepare(config, root=ROOT):
    validate(config)
    root = Path(root).resolve()
    local = root / '.local'
    output = local / 'frame-2022'
    if local.is_symlink() or output.is_symlink():
        raise ValueError('The private output directory must not be a symlink.')
    if output.exists():
        raise ValueError('Output already exists. Preserve it before preparing another profile.')
    package, app = identity(config['launcher'])
    source = (NATIVE / 'Control.cs').read_text()
    replacements = {
        'const string Target="' + TARGET + '";': 'const string Target="' + app + '";',
        'Version=' + REFERENCE_FIRMWARE + ';': 'Version=' + config['firmware'] + ';',
        PACKAGE_DIR: '/opt/usr/apps/' + package,
    }
    for old, new in replacements.items():
        if source.count(old) != 1:
            raise ValueError('The reviewed native helper source changed; review before preparing.')
        source = source.replace(old, new)
    runner = (NATIVE / 'run.py').read_text()
    old_model = "get('modelName')!='QA55LS03DAWXXY'"
    if runner.count(old_model) != 1 or "d=r/'.local/native-home'" not in runner:
        raise ValueError('The reviewed native runner changed; review before preparing.')
    runner = runner.replace(old_model, "get('modelName')!='" + config['model'] + "'")
    runner = runner.replace("d=r/'.local/native-home'", "d=r/'.local/frame-2022'")
    # Validate all inputs before creating output. Nothing is installed or signed.
    output.mkdir(parents=True, mode=0o700)
    (output / 'profile.json').write_text(json.dumps(config, indent=2) + '\n')
    (output / 'profile.json').chmod(0o600)
    (output / 'Control.cs').write_text(source)
    (output / 'Control.csproj').write_bytes(project())
    (output / 'run.py').write_text(runner)
    (output / 'run.py').chmod(0o700)
    return output


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', type=Path, required=True,
                        help='Owner configuration under .local/; never a signing password file.')
    args = parser.parse_args()
    try:
        config = json.loads(args.config.read_text())
        prepare(config)
    except (OSError, ValueError) as error:
        raise SystemExit(str(error) if isinstance(error, ValueError) and not isinstance(error, json.JSONDecodeError)
                         else 'Cannot read the profile or prepare private output.') from None
    print('Prepared 2022 Frame helper source under .local/frame-2022/. No TV connection made.')


if __name__ == '__main__':
    main()
