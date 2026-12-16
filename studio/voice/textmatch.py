"""대본과 받아쓰기를 맞춰 보는 글자 비교 (align.py 가 쓴다. 표준 라이브러리만 써서 어느 환경에서나 시험할 수 있다).

대본은 읽는 그대로 한글로 쓰고(이천 킬로미터, 열일곱 시간 삼십육 분, 엑스선), 받아쓰기는 2000km, 17시간 36분, X선처럼 적는다.
받아쓰기를 여러 가지로 한글 읽기로 바꿔 본 것 가운데 가장 잘 맞는 것을 일치율로 쓴다.
바꿔 보는 것은 표기뿐이라, 실제로 다르게 읽은 말(한쪽 → 안쪽)은 그대로 낮게 나온다.
"""
import difflib
import re

norm = lambda s: re.sub(r'[\s.,!?、，。·~…"\'()\-]+', '', s)

SINO = '영일이삼사오육칠팔구'
NT, NO = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'], ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉']


def sino(n):
    if n == 0: return '영'
    out = ''
    for u, name in ((10 ** 12, '조'), (10 ** 8, '억'), (10 ** 4, '만'), (1, '')):
        q, n = divmod(n, u)
        if not q: continue
        part = ''
        for v, nm in ((1000, '천'), (100, '백'), (10, '십'), (1, '')):
            d, q = divmod(q, v)
            if d: part += ('' if d == 1 and nm else SINO[d]) + nm
        out += ('' if name == '만' and part == '일' else part) + name
    return out


native = lambda n: (NT[n // 10] + NO[n % 10]) if 1 <= n < 100 else sino(n)

# 고유어로 세는 말 앞의 숫자(열일곱 시간, 한 시, 마흔아홉 개). 나머지(분, 초, 년, 월, 킬로미터 …)는 한자어로 읽는다.
NATIVE_COUNTERS = ('시간', '시', '개', '명', '마리', '살', '달', '번', '가지', '곳', '장', '권', '대', '척', '줄', '잔', '사람', '군데', '차례', '바퀴', '켤레', '쌍', '배')


def smart(n, rest):
    if 1 <= n < 100 and rest.lstrip().startswith(NATIVE_COUNTERS):
        w = native(n)
        return w[:-1] + '스무' if w.endswith('스물') else w   # 스무 개, 스무 살
    return sino(n)


# 단위와 영문 약자 (받아쓰기 쪽만 바꾼다)
UNITS = [(r'km/h', '킬로미터'), (r'km', '킬로미터'), (r'cm', '센티미터'), (r'mm', '밀리미터'), (r'kg', '킬로그램'),
         (r'(?<=\d)\s*m(?![A-Za-z])', '미터'), (r'(?<=\d)\s*g(?![A-Za-z])', '그램'), (r'°C|℃', '도'), (r'%', '퍼센트')]
WORDS = {'NASA': '나사', 'NOAA': '노아', 'ESA': '이사', 'UNESCO': '유네스코', 'NATO': '나토'}
LETTER = dict(zip('ABCDEFGHIJKLMNOPQRSTUVWXYZ', ['에이', '비', '씨', '디', '이', '에프', '지', '에이치', '아이', '제이', '케이', '엘', '엠', '엔', '오', '피', '큐', '알', '에스', '티', '유', '브이', '더블유', '엑스', '와이', '지']))


def units(s):
    for pat, ko in UNITS: s = re.sub(pat, ko, s)
    return s


def letters(s):
    s = re.sub(r'[A-Za-z]+', lambda m: WORDS.get(m[0].upper(), m[0]), s)
    return re.sub(r'[A-Z]+', lambda m: ''.join(LETTER[c] for c in m[0]), s)


def spell(s, f):
    """숫자를 한글 읽기로. f(n) 또는 f(n, 뒤따르는 글)."""
    s = re.sub(r'(?<=\d),(?=\d{3})', '', s)
    s = re.sub(r'(\d+)\.(\d+)', lambda m: sino(int(m[1])) + '점' + ''.join(SINO[int(c)] for c in m[2]), s)
    two = f.__code__.co_argcount == 2
    return re.sub(r'\d+', lambda m: f(int(m[0]), m.string[m.end():]) if two else f(int(m[0])), s).replace('%', '퍼센트')


def variants(heard):
    u = units(heard)
    out = [heard, spell(heard, sino), spell(heard, native), spell(heard, native).replace('스물', '스무')]
    for base in (u, letters(u)):
        out += [spell(base, sino), spell(base, smart), spell(base, native)]
    return out


# 조사 '의'는 흔히 [에]로 읽고 받아쓰기도 '에'로 적는다(땅 위의 → 땅 위에). 낱말 끝의 '의'는 양쪽 모두 '에'로 본다.
particle = lambda s: re.sub(r'의(?=[\s,.!?]|$)', '에', s)


def similarity(text, heard):
    a = norm(particle(text))
    return max(difflib.SequenceMatcher(None, a, norm(particle(h))).ratio() for h in variants(heard))
