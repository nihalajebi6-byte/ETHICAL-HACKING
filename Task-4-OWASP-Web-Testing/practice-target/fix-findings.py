from openpyxl import load_workbook

p = r"..\findings-workbook.xlsx"
w = load_workbook(p)
s = w["Findings"]

for dest, src in zip(range(4,11), range(33,40)):
    for col in range(1,17):
        s.cell(dest,col).value = s.cell(src,col).value
    s.cell(dest,8).value = f"=IF(OR(F{dest}='',G{dest}=''),' ',F{dest}*G{dest})"
    s.cell(dest,9).value = f'=IF(H{dest}="","",IF(H{dest}>=20,"Critical",IF(H{dest}>=12,"High",IF(H{dest}>=6,"Medium","Low"))))'

for r in range(33,40):
    for c in range(1,17):
        s.cell(r,c).value = None

w.save(p)
print("Findings moved to rows 4-10.")
