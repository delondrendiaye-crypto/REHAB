"""Assemble exact book assets for the REHAB static Pages deployment."""
from pathlib import Path
import hashlib, json, sys

root=Path(sys.argv[1]).resolve()
manifest=json.loads((root/'manifest.json').read_text(encoding='utf-8'))
for key, record in manifest.items():
    output=root/record['name']
    digest=hashlib.sha256()
    total=0
    with output.with_suffix(output.suffix+'.tmp').open('wb') as dest:
        for part in record['parts']:
            source=root/part['path']
            buf=source.read_bytes()
            assert len(buf)==part['size'], source
            total+=len(buf)
            digest.update(buf)
            dest.write(buf)
    assert total==record['size'], (key,total)
    assert digest.hexdigest()==record['sha256'], key
    output.with_suffix(output.suffix+'.tmp').replace(output)
    print('Verified:',output.name,total,'bytes')
