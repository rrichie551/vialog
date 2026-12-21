"""Print the last Maestro steps and their status from a --debug-output folder."""
import json, os, sys
files = [os.path.join(r, n) for r, _, ns in os.walk(sys.argv[1]) for n in ns if n.startswith('commands') and n.endswith('.json')]
for f in sorted(files):
    rows = []
    for c in json.load(open(f)):
        cmd = c.get('command', {})
        name = next(iter(cmd), '?')
        body = cmd.get(name) or {}
        desc = body.get('description') or json.dumps(body.get('selector') or body.get('text') or body.get('sourceDescription') or '')[:90]
        rows.append(f"{(c.get('metadata') or {}).get('status','?'):10} {name} {desc}")
    print(f); print('\n'.join(r for r in rows if not r.startswith('SKIPPED'))[-2500:])
