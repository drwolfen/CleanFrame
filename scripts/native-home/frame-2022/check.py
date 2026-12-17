"""Offline checks for the 2022 LS03B native Home profile. No TV or SDK access."""
import importlib.util
import json
from pathlib import Path
import shutil
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[3]
SOURCE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('frame_2022_prepare', SOURCE / 'prepare.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


def fixture():
    root = Path(tempfile.mkdtemp(prefix='cleanframe-2022-tests-')).resolve()
    (root / 'app').mkdir()
    shutil.copy2(ROOT / 'app/icon.png', root / 'app/icon.png')
    config = json.loads((SOURCE / 'profile.example.json').read_text())
    return root, config


class PreparationTests(unittest.TestCase):
    def test_profile_and_generated_source(self):
        root, config = fixture()
        out = module.prepare(config, root)
        self.assertEqual((out / 'profile.json').stat().st_mode & 0o777, 0o600)
        source = (out / 'Control.cs').read_text()
        self.assertIn('const string Target="' + config['launcher']['app_id'] + '";', source)
        self.assertIn('Version=' + config['firmware'] + ';', source)
        self.assertIn('/opt/usr/apps/' + config['launcher']['package_id'], source)
        self.assertNotIn('nClrkHome1', source)
        csproj = (out / 'Control.csproj').read_text()
        self.assertIn('netcoreapp3.1', csproj)
        self.assertIn('<RollForward>Major</RollForward>', csproj)
        runner = (out / 'run.py').read_text()
        self.assertIn("get('modelName')!='" + config['model'] + "'", runner)
        self.assertIn("d=r/'.local/frame-2022'", runner)
        self.assertNotIn('QA55LS03DAWXXY', runner)

    def test_refuses_other_firmware_and_bad_identities(self):
        root, config = fixture()
        for key, value in [('profile', 'other'), ('firmware', 'T-PTMDEUC-9999.0'), ('model', '../bad')]:
            bad = dict(config); bad[key] = value
            with self.assertRaises(ValueError):
                module.prepare(bad, root)
        bad = dict(config); bad['launcher'] = {'package_id': 'AbCdEf1234', 'app_id': 'ZyXwVu9876.Home'}
        with self.assertRaises(ValueError):
            module.prepare(bad, root)
        bad = dict(config); bad['password'] = 'secret'
        with self.assertRaises(ValueError):
            module.prepare(bad, root)
        self.assertFalse((root / '.local/frame-2022').exists())

    def test_refuses_overwrite_and_symlink_output(self):
        root, config = fixture()
        module.prepare(config, root)
        with self.assertRaises(ValueError):
            module.prepare(config, root)
        root2, config2 = fixture()
        local = root2 / '.local'
        local.mkdir()
        (local / 'frame-2022').symlink_to(root2)
        with self.assertRaises(ValueError):
            module.prepare(config2, root2)


if __name__ == '__main__':
    unittest.main(verbosity=2)
