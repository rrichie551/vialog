"""Prints 'RUNTIME_ID|small|standard|large' using only device types the newest iOS runtime supports."""
import json, re, subprocess
rts = json.loads(subprocess.check_output(['xcrun', 'simctl', 'list', 'runtimes', '-j']))['runtimes']
rt = [r for r in rts if r['platform'] == 'iOS' and r['isAvailable']][-1]
names = [d['name'] for d in rt['supportedDeviceTypes'] if d['name'].startswith('iPhone')]
num = lambda n: int((re.search(r'iPhone (\d+)', n) or [0, 0])[1] or 0)
small = [n for n in names if n.startswith('iPhone SE')] or [n for n in names if re.fullmatch(r'iPhone \d+e', n)] or [n for n in names if 'mini' in n]
std = sorted([n for n in names if re.fullmatch(r'iPhone \d+', n)], key=num)
big = sorted([n for n in names if n.endswith('Pro Max')], key=num)
pick = [small[-1] if small else names[0], std[-1] if std else names[-1], big[-1] if big else names[-1]]
print('|'.join([rt['identifier']] + pick))
