with open('/home/claude/ExecutiveGaugeGrid/preview.html', 'r') as f:
    content = f.read()
# The sections append to the wrong target - fix
content = content.replace(
    "  root.querySelector('#root') ? null : null;\n  document.querySelector('.executive-gauge-grid').appendChild(sec);",
    "  document.querySelector('.executive-gauge-grid').appendChild(sec);"
)
# Also the root div already IS .executive-gauge-grid so sections should append directly
with open('/home/claude/ExecutiveGaugeGrid/preview.html', 'w') as f:
    f.write(content)
print("Fixed")
