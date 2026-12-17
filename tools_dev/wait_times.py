"""US visa interview wait times: turn the State Department table into data files for /us-visa-wait-times/.

Source: https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/global-visa-wait-times.html
(updated monthly by the State Department; the site blocks simple scripts, so the table is copied in a browser).

Input  data/us-visa-wait-times-raw.txt – first line "updated=YYYY-MM-DD", then rows "City|b1b2_avg|b1b2_next|fmj|hlopq|cd"
       separated by ";" or new lines. Values: a number of months, "<" (under half a month) or "-" (not reported).
       This is the compact form the fortnightly Chrome task writes into the Google Doc "VisaPhotoBooth Chrome log".
Output data/us-visa-wait-times.json          – the newest table (also a free download for developers)
       data/us-visa-wait-times-history.json  – one snapshot per State Department update, kept for trends

Run: python3 tools_dev/wait_times.py  (then python3 build.py)
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, 'data', 'us-visa-wait-times-raw.txt')
OUT = os.path.join(ROOT, 'data', 'us-visa-wait-times.json')
HIST = os.path.join(ROOT, 'data', 'us-visa-wait-times-history.json')
SOURCE = 'https://travel.state.gov/content/travel/en/us-visas/visa-information-resources/global-visa-wait-times.html'
COLS = ['b1b2_avg', 'b1b2_next', 'fmj', 'hlopq', 'cd']

# Country of each US embassy / consulate (for search by country). Unknown posts fall back to "".
COUNTRY = {
 'Abidjan': "Côte d'Ivoire", 'Abu Dhabi': 'United Arab Emirates', 'Abuja': 'Nigeria', 'Accra': 'Ghana', 'Adana': 'Turkey',
 'Addis Ababa': 'Ethiopia', 'Algiers': 'Algeria', 'Almaty': 'Kazakhstan', 'Amman': 'Jordan', 'Amsterdam': 'Netherlands',
 'Ankara': 'Turkey', 'Antananarivo': 'Madagascar', 'Apia': 'Samoa', 'Ashgabat': 'Turkmenistan', 'Asmara': 'Eritrea',
 'Astana': 'Kazakhstan', 'Asuncion': 'Paraguay', 'Athens': 'Greece', 'Auckland': 'New Zealand', 'Baghdad': 'Iraq',
 'Baku': 'Azerbaijan', 'Bamako': 'Mali', 'Bandar Seri Begawan': 'Brunei', 'Bangkok': 'Thailand',
 'Bangui': 'Central African Republic', 'Banjul': 'Gambia', 'Barcelona': 'Spain', 'Beijing': 'China', 'Beirut': 'Lebanon',
 'Belfast': 'United Kingdom', 'Belgrade': 'Serbia', 'Belmopan': 'Belize', 'Berlin': 'Germany', 'Bern': 'Switzerland',
 'Bishkek': 'Kyrgyzstan', 'Bogota': 'Colombia', 'Brasilia': 'Brazil', 'Bratislava': 'Slovakia', 'Brazzaville': 'Republic of the Congo',
 'Bridgetown': 'Barbados', 'Brussels': 'Belgium', 'Bucharest': 'Romania', 'Budapest': 'Hungary', 'Buenos Aires': 'Argentina',
 'Bujumbura': 'Burundi', 'Cairo': 'Egypt', 'Calgary': 'Canada', 'Canberra': 'Australia', 'Cape Town': 'South Africa',
 'Caracas': 'Venezuela', 'Casablanca': 'Morocco', 'Chengdu': 'China', 'Chennai (Madras)': 'India', 'Chiang Mai': 'Thailand',
 'Chisinau': 'Moldova', 'Ciudad Juarez': 'Mexico', 'Colombo': 'Sri Lanka', 'Conakry': 'Guinea', 'Copenhagen': 'Denmark',
 'Cotonou': 'Benin', 'Curacao': 'Curaçao', 'Dakar': 'Senegal', 'Damascus': 'Syria', 'Dar Es Salaam': 'Tanzania',
 'Dhahran': 'Saudi Arabia', 'Dhaka': 'Bangladesh', 'Dili': 'Timor-Leste', 'Djibouti': 'Djibouti', 'Doha': 'Qatar',
 'Dubai': 'United Arab Emirates', 'Dublin': 'Ireland', 'Durban': 'South Africa', 'Dushanbe': 'Tajikistan',
 'Edinburgh': 'United Kingdom', 'Erbil': 'Iraq', 'Florence': 'Italy', 'Frankfurt': 'Germany', 'Freetown': 'Sierra Leone',
 'Fukuoka': 'Japan', 'Gaborone': 'Botswana', 'Georgetown': 'Guyana', 'Guadalajara': 'Mexico', 'Guangzhou': 'China',
 'Guatemala City': 'Guatemala', 'Guayaquil': 'Ecuador', 'Halifax': 'Canada', 'Hamilton': 'Bermuda', 'Hanoi': 'Vietnam',
 'Harare': 'Zimbabwe', 'Havana': 'Cuba', 'Helsinki': 'Finland', 'Hermosillo': 'Mexico', 'Ho Chi Minh City': 'Vietnam',
 'Hong Kong': 'Hong Kong', 'Hyderabad': 'India', 'Islamabad': 'Pakistan', 'Istanbul': 'Turkey', 'Jakarta': 'Indonesia',
 'Jeddah': 'Saudi Arabia', 'Jerusalem': 'Jerusalem', 'Johannesburg': 'South Africa', 'Juba': 'South Sudan',
 'Kabul': 'Afghanistan', 'Kampala': 'Uganda', 'Kaohsiung': 'Taiwan', 'Karachi': 'Pakistan', 'Kathmandu': 'Nepal',
 'Khartoum': 'Sudan', 'Kigali': 'Rwanda', 'Kingston': 'Jamaica', 'Kinshasa': 'DR Congo', 'Kolkata': 'India',
 'Kolonia': 'Micronesia', 'Koror': 'Palau', 'Krakow': 'Poland', 'Kuala Lumpur': 'Malaysia', 'Kuwait': 'Kuwait',
 'Kyiv': 'Ukraine', 'La Paz': 'Bolivia', 'Lagos': 'Nigeria', 'Lahore': 'Pakistan', 'Libreville': 'Gabon',
 'Lilongwe': 'Malawi', 'Lima': 'Peru', 'Lisbon': 'Portugal', 'Ljubljana': 'Slovenia', 'Lome': 'Togo',
 'London': 'United Kingdom', 'Luanda': 'Angola', 'Lusaka': 'Zambia', 'Luxembourg': 'Luxembourg', 'Madrid': 'Spain',
 'Majuro': 'Marshall Islands', 'Malabo': 'Equatorial Guinea', 'Managua': 'Nicaragua', 'Manama': 'Bahrain',
 'Manila': 'Philippines', 'Maputo': 'Mozambique', 'Marseille': 'France', 'Maseru': 'Lesotho', 'Matamoros': 'Mexico',
 'Mbabane': 'Eswatini', 'Melbourne': 'Australia', 'Merida': 'Mexico', 'Mexicali Tpf': 'Mexico', 'Mexico City': 'Mexico',
 'Milan': 'Italy', 'Minsk': 'Belarus', 'Monrovia': 'Liberia', 'Monterrey': 'Mexico', 'Montevideo': 'Uruguay',
 'Montreal': 'Canada', 'Mumbai (Bombay)': 'India', 'Munich': 'Germany', 'Muscat': 'Oman', 'N`Djamena': 'Chad',
 'Naha': 'Japan', 'Nairobi': 'Kenya', 'Naples': 'Italy', 'Nassau': 'Bahamas', 'New Delhi': 'India', 'Niamey': 'Niger',
 'Nicosia': 'Cyprus', 'Nogales': 'Mexico', 'Nouakchott': 'Mauritania', 'Nuevo Laredo': 'Mexico', 'Osaka/Kobe': 'Japan',
 'Oslo': 'Norway', 'Ottawa': 'Canada', 'Ouagadougou': 'Burkina Faso', 'Panama City': 'Panama', 'Paramaribo': 'Suriname',
 'Paris': 'France', 'Perth': 'Australia', 'Phnom Penh': 'Cambodia', 'Podgorica': 'Montenegro', 'Ponta Delgada': 'Portugal',
 'Port Au Prince': 'Haiti', 'Port Louis': 'Mauritius', 'Port Moresby': 'Papua New Guinea', 'Port Of Spain': 'Trinidad and Tobago',
 'Porto Alegre': 'Brazil', 'Prague': 'Czech Republic', 'Praia': 'Cabo Verde', 'Pretoria': 'South Africa', 'Pristina': 'Kosovo',
 'Quebec': 'Canada', 'Quito': 'Ecuador', 'Rangoon': 'Myanmar', 'Recife': 'Brazil', 'Reykjavik': 'Iceland', 'Riga': 'Latvia',
 'Rio De Janeiro': 'Brazil', 'Riyadh': 'Saudi Arabia', 'Rome': 'Italy', 'San Jose': 'Costa Rica', 'San Salvador': 'El Salvador',
 'Sanaa': 'Yemen', 'Santiago': 'Chile', 'Santo Domingo': 'Dominican Republic', 'Sao Paulo': 'Brazil', 'Sapporo': 'Japan',
 'Sarajevo': 'Bosnia and Herzegovina', 'Seoul': 'South Korea', 'Shanghai': 'China', 'Shenyang': 'China', 'Singapore': 'Singapore',
 'Skopje': 'North Macedonia', 'Sofia': 'Bulgaria', 'St Georges': 'Grenada', 'St Petersburg': 'Russia', 'Stockholm': 'Sweden',
 'Surabaya': 'Indonesia', 'Suva': 'Fiji', 'Sydney': 'Australia', 'Taipei': 'Taiwan', 'Tallinn': 'Estonia',
 'Tashkent': 'Uzbekistan', 'Tbilisi': 'Georgia', 'Tegucigalpa': 'Honduras', 'Tel Aviv': 'Israel', 'Tijuana': 'Mexico',
 'Tirana': 'Albania', 'Tokyo': 'Japan', 'Toronto': 'Canada', 'Tripoli': 'Libya', 'Tunis': 'Tunisia',
 'Ulaanbaatar': 'Mongolia', 'Valletta': 'Malta', 'Vancouver': 'Canada', 'Vienna': 'Austria', 'Vientiane': 'Laos',
 'Vilnius': 'Lithuania', 'Vladivostok': 'Russia', 'Warsaw': 'Poland', 'Windhoek': 'Namibia', 'Wuhan': 'China',
 'Yaounde': 'Cameroon', 'Yekaterinburg': 'Russia', 'Yerevan': 'Armenia', 'Zagreb': 'Croatia',
}


def val(s):
    s = s.strip()
    if s in ('-', '', 'NA'):
        return None
    if s.startswith('<'):
        return 0.25  # "< 0.5 Month" on the official table
    return float(s)


def parse(text):
    m = re.search(r'updated=(\d{4}-\d{2}-\d{2})', text)
    if not m:
        sys.exit('No "updated=YYYY-MM-DD" line found')
    body = text[m.end():]
    rows = []
    for part in re.split(r'[;\n]', body):
        f = [x.strip() for x in part.split('|')]
        if len(f) != 6 or not f[0] or f[0] == 'NA':
            continue
        rows.append(dict(post=f[0], country=COUNTRY.get(f[0], ''), **{c: val(x) for c, x in zip(COLS, f[1:])}))
    if len(rows) < 150:
        sys.exit(f'Only {len(rows)} rows parsed – refusing to overwrite the data (expected about 240)')
    return m.group(1), rows


def main():
    updated, rows = parse(open(RAW, encoding='utf-8').read())
    missing = [r['post'] for r in rows if not r['country']]
    if missing:
        print('Posts with no country yet (add them to COUNTRY):', ', '.join(missing))
    data = {'updated': updated, 'source': SOURCE, 'unit': 'months; 0.25 = under half a month; null = not reported',
            'columns': {'b1b2_avg': 'B1/B2 visitor visa: average wait (fee payment to interview), last month',
                        'b1b2_next': 'B1/B2 visitor visa: next available interview',
                        'fmj': 'F, M, J student and exchange visas: next available interview',
                        'hlopq': 'H, L, O, P, Q petition-based work visas: next available interview',
                        'cd': 'C, D, C1/D crew and transit visas: next available interview'},
            'posts': rows}
    json.dump(data, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    hist = json.load(open(HIST, encoding='utf-8')) if os.path.exists(HIST) else {}
    hist[updated] = {r['post']: [r[c] for c in COLS] for r in rows}
    json.dump(dict(sorted(hist.items())), open(HIST, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(rows)} posts, updated {updated}; history has {len(hist)} snapshot(s)')


if __name__ == '__main__':
    main()
