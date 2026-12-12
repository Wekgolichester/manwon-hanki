"""표본 CSV → 웹용 집계 JSON (가게명·주소 없음)
실행: python3 build_data.py data/표본_익명.csv data/site_data.json data
세 번째 인자: 유동인구·직장가·참가격 CSV가 있는 폴더(data/)
공개용 표본_익명.csv는 가게 이름·주소·메뉴명을 뺀 파일이라, 수집 화면의 '중구 짜장면 예시' 메뉴명은 비어서 나옴(원본 표본표시_전체.csv로 돌리면 채워짐)
"""
import sys, json, hashlib, re
import pandas as pd

src, out = sys.argv[1], sys.argv[2]
flow_dir = sys.argv[3] if len(sys.argv) > 3 else None   # 유동인구 CSV 3종 + 참가격 비교가 있는 폴더
d = pd.read_csv(src)
if '가격' in d.columns and '가격_숫자' not in d.columns:
    d = d.rename(columns={'가격': '가격_숫자'})
s = d[d['표본구분'] == '표본'].copy()
MENUS = ['김치찌개', '짜장면', '알리오올리오']
GUS = sorted(d['구'].dropna().unique())
STEPS = list(range(6000, 20001, 500))          # 예산 슬라이더 6,000~20,000원, 500원 단위

res = {'meta': {
    'source': '표본표시_전체.csv (Drive visualization_project_02, 수정 2026-11-26)',
    'sha256': hashlib.sha256(open(src, 'rb').read()).hexdigest()[:16],
    'rows_total': int(len(d)), 'rows_excluded': int((d['표본구분'] == '대상아님').sum()),
    'rows_reserve': int((d['표본구분'] == '예비').sum()), 'rows_sample': int(len(s)),
    'steps': STEPS},
    'base': {}, 'cells': [], 'flow': None}

for rng, ss in [('all', s), ('basic', s[s['기본변형'] == '기본'])]:
    for m in MENUS:
        g = ss[ss['메뉴'] == m]
        med = float(g['가격_숫자'].median())
        gm = g.groupby('구')['가격_숫자'].median()
        res['base'][f'{rng}|{m}'] = dict(n=int(len(g)), median=med,
            k=int((g['가격_숫자'] <= 10000).sum()),
            sd_rel=round(float(((gm / med - 1) * 100).std(ddof=1)), 1))
        if rng == 'all':   # 프랜차이즈 뺀 비교(‘직접 탐색하기’ 화면용 요약값)
            gn = g[~g['프랜차이즈_100'].astype(bool)]
            res['base'][f'{rng}|{m}'].update(n_nofr=int(len(gn)), k_nofr=int((gn['가격_숫자'] <= 10000).sum()))
        for gu in GUS:
            x = g[g['구'] == gu]['가격_숫자']
            c = dict(gu=gu, menu=m, range=rng, n=int(len(x)))
            if len(x):
                c.update(median=float(x.median()), min=float(x.min()), max=float(x.max()),
                         q1=float(x.quantile(.25)), q3=float(x.quantile(.75)), mean=round(float(x.mean())),
                         rel=round((float(x.median()) / med - 1) * 100, 1),
                         kb=[int((x <= b).sum()) for b in STEPS])
                if rng == 'all':
                    nf = g[(g['구'] == gu) & (~g['프랜차이즈_100'].astype(bool))]['가격_숫자']
                    c.update(n_nofr=int(len(nf)), median_nofr=float(nf.median()) if len(nf) else None)
            res['cells'].append(c)

# 기본/변형 비교 (메뉴별 표본 수·가운데 값)
res['variant'] = {m: {k: dict(n=int(len(g)), median=float(g['가격_숫자'].median()))
                      for k, g in s[s['메뉴'] == m].groupby('기본변형')} for m in MENUS}

# 추첨 장면용 예시: 중구 짜장면 후보 메뉴명·가격·구분 (가게명 없음)
ex = d[(d['메뉴'] == '짜장면') & (d['구'] == '중구')]
clean = lambda t: re.sub(r'[^\w\s()·+~/,\.-]', '', str(t)).strip()
def menu_name(r):   # 메뉴명에 가게 이름이 들어간 경우(예: '○○각짜장면') 가게 이름 부분을 지움
    if '메뉴명' not in r or pd.isna(r['메뉴명']): return ''
    t = str(r['메뉴명'])
    st = str(r['상호명']) if '상호명' in r and pd.notna(r['상호명']) else ''
    for k in {st, st.replace(' ', '')} - {''}:
        t = t.replace(k, '')
    t = clean(t)
    return t if t else str(r['메뉴'])
res['example'] = dict(gu='중구', menu='짜장면', rows=[
    dict(name=menu_name(r), price=int(r['가격_숫자']) if pd.notna(r['가격_숫자']) else None,
         kind=r['표본구분'], why=(r['제외사유'] if pd.notna(r['제외사유']) else ''))
    for _, r in ex.iterrows()])

if flow_dir:
    import os
    P = lambda f: pd.read_csv(os.path.join(flow_dir, f))
    a, h = P('유동인구_주민1명당.csv'), P('유동인구_면적당.csv')
    # 팀원 파일의 가운데 값·표본 수가 우리 표본 계산과 같은지 검산
    for _, r in a.iterrows():
        for m in MENUS:
            c = next(x for x in res['cells'] if x['gu'] == r['구'] and x['menu'] == m and x['range'] == 'all')
            assert c['median'] == r[m + '_가운데값'] and c['n'] == r[m + '_표본수'], (r['구'], m)
    w = P('직장가지표_구별.csv')     # 직장가 지표(팀원 파일): 직장인구 ÷ 주거인구, 1ha당 기준
    for _, r in w.iterrows():
        for m in MENUS:
            c = next(x for x in res['cells'] if x['gu'] == r['구'] and x['menu'] == m and x['range'] == 'all')
            assert c['median'] == r[m + '_가운데값'] and c['n'] == r[m + '_표본수'], ('workplace', r['구'], m)
    # 직장가 파일의 1ha당 주거인구가 유동인구 파일과 같은 값인지(같은 출처인지) 확인
    jr = w.merge(a, on='구', suffixes=('_w', '_a'))
    assert (jr['1ha당_주거인구_w'] == jr['1ha당_주거인구_a']).all()
    assert (abs(w['1ha당_직장인구'] / w['1ha당_주거인구'] - w['직장인구÷주거인구']) < 1e-3).all()
    basis = '서울시 상권분석서비스 길단위 유동인구·주거인구 (2026년 2분기, 팀원 가공 파일)'
    basis_w = '서울시 상권분석서비스 지역상권별 현황 인구수의 직장인구·주거인구 1ha당 값 (2분기, 팀원 가공 파일 「직장가지표_구별」, 주거인구는 유동인구 파일과 같은 값)'
    res['flow'] = dict(basis=basis, basis_w=basis_w, ind=[
        dict(key='res', short='핫플 지표', label='주민 1명당 유동인구', unit='명', axis='주민 1명당 유동인구 많음 →',
             note='핫플 지표 = 유동인구 ÷ 주거인구. 주민 수에 비해 바깥에서 얼마나 찾아오는지', basis=basis,
             values={r['구']: float(r['주민1명당_유동인구']) for _, r in a.iterrows()}),
        dict(key='work', short='직장가 지표', label='직장인구 ÷ 주거인구', unit='', axis='사는 사람보다 일하는 사람이 많음 →',
             note='직장가 지표 = 직장인구 ÷ 주거인구(1ha당 기준). 1보다 크면 사는 사람보다 일하는 사람이 많은 구', basis=basis_w,
             values={r['구']: float(r['직장인구÷주거인구']) for _, r in w.iterrows()}),
        dict(key='ha', short='1ha당 유동인구', label='1ha당 유동인구', unit='명', axis='1ha당 유동인구 많음 →',
             note='1ha당 유동인구 = 같은 넓이에 사람이 얼마나 빽빽한지(밀도). 주택가가 많은 구도 높게 나오기 쉬움', basis=basis,
             values={r['구']: float(r['길단위유동인구_1ha당명']) for _, r in h.iterrows()})])
    # 참가격 비교: 팀원 수정본(표본 1,489곳 기준). 표본 평균은 우리 계산과 맞는지 검산하고, 웹에는 우리 계산값을 씀
    cg = pd.read_csv(os.path.join(flow_dir, '참가격_비교.csv'))
    res['cham'] = []
    for _, r in cg.iterrows():
        x = s[s['메뉴'] == r['메뉴']]['가격_숫자']
        assert int(r['가게 수']) == len(x), r['메뉴']
        ours = round(float(x.mean()), 1)
        ch = None if pd.isna(r['한국소비자원 참가격']) else float(r['한국소비자원 참가격'])
        if ch is not None:
            assert abs(ours - float(r['수집 데이터'])) < 0.05, (r['메뉴'], ours, r['수집 데이터'])
        else:
            print('참가격 없는 메뉴 — 팀원 파일 평균', r['수집 데이터'], '/ 우리 계산', ours, '(웹에는 우리 계산값)')
        res['cham'].append(dict(menu=r['메뉴'], stores=len(x), ours=ours, cham=ch,
                                pct=None if ch is None else round((ours / ch - 1) * 100, 2)))

# 서울 전체(구 구분 없이) 요약: 가운데 값·평균·표준편차·분포(1,000원 구간 개수) + 평균이 가장 많이 끌려간 구
res['seoul'] = {}
for m in MENUS:
    x = s[s['메뉴'] == m]['가격_숫자']
    g = s[s['메뉴'] == m].groupby('구')['가격_숫자']
    gap = (g.mean() / g.median() - 1) * 100
    gx = gap.abs().idxmax(); xx = s[(s['메뉴'] == m) & (s['구'] == gx)]['가격_숫자']
    # 오른쪽 닫힌 구간 (lo, lo+1000]: 10,000원짜리는 (9,000, 10,000] 칸 → 만 원 선 왼쪽 칸이 전부 '만 원 이하'
    edges = list(range(2000, 34001, 1000))
    hist = [int(((x > lo) & (x <= lo + 1000)).sum()) for lo in edges[:-1]]
    assert sum(hist) == len(x)
    res['seoul'][m] = dict(n=int(len(x)), mean=round(float(x.mean()), 1), median=float(x.median()), sd=round(float(x.std(ddof=1)), 1),
        min=float(x.min()), q1=float(x.quantile(.25)), q3=float(x.quantile(.75)), max=float(x.max()),
        hist=dict(lo=2000, w=1000, closed='right', counts=hist),
        gap_over5=int((gap.abs() > 5).sum()), gu=dict(gu=gx, n=int(len(xx)), median=float(xx.median()), mean=round(float(xx.mean()), 1),
        sd=round(float(xx.std(ddof=1)), 1), gap=round(float(gap[gx]), 1)))

json.dump(res, open(out, 'w'), ensure_ascii=False)
print({k: v for k, v in res['base'].items()})
print('variant', res['variant'])
