# evaluation photos for the fish finder: research-grade iNaturalist observations via GBIF (checking only; never committed or embedded)
import json, os, sys, time, urllib.request, urllib.parse, concurrent.futures as cf
OUT = sys.argv[1]; PER = int(sys.argv[2]) if len(sys.argv) > 2 else 6
UA = {'User-Agent': 'Mozilla/5.0 (compatible; asset-fetch)'}
SCI = {
 'kr_bitterling': 'Rhodeus uyekii', 'kr_korean_bitterling': 'Rhodeus notatus', 'kr_rosy_bitterling': 'Rhodeus ocellatus', 'kr_lanceolate_bitterling': 'Tanakia lanceolata',
 'kr_striped_shiner': 'Acheilognathus yamatsutae', 'kr_sword_bitterling': 'Tanakia koreensis', 'kr_nakdong_bitterling': 'Tanakia latimarginata', 'kr_rhombic_bitterling': 'Acheilognathus rhombeus',
 'kr_big_bitterling': 'Acheilognathus macropterus', 'kr_spiny_bitterling': 'Acheilognathus chankaensis', 'kr_crucian': 'Carassius auratus', 'kr_pale_chub': 'Zacco platypus',
 'kr_dark_chub': 'Nipponocypris temminckii', 'kr_korean_chub': 'Nipponocypris koreanus', 'kr_opsariichthys': 'Opsariichthys uncirostris', 'kr_dace': 'Rhynchocypris oxycephalus',
 'kr_amur_minnow': 'Rhynchocypris steindachneri', 'kr_kumgang_minnow': 'Rhynchocypris kumgangensis', 'kr_gudgeon': 'Pungtungia herzi', 'kr_false_dace': 'Pseudorasbora parva',
 'kr_shiri': 'Coreoleuciscus splendidus', 'kr_true_shiri': 'Coreoleuciscus aeruginos', 'kr_squalidus': 'Squalidus japonicus', 'kr_true_squalidus': 'Squalidus chankaensis',
 'kr_slender_gudgeon': 'Squalidus gracilis', 'kr_striped_gudgeon': 'Gnathopogon strigatus', 'kr_dwarf_minnow': 'Aphyocypris chinensis', 'kr_sarcocheilichthys': 'Sarcocheilichthys variegatus',
 'kr_rainbow_gudgeon': 'Sarcocheilichthys nigripinnis', 'kr_sand_loach': 'Pseudogobio esocinus', 'kr_false_gudgeon': 'Abbottina rivularis', 'kr_abbottina': 'Abbottina springeri',
 'kr_microphysogobio': 'Microphysogobio yaluensis', 'kr_longfin_gudgeon': 'Microphysogobio longidorsalis', 'kr_jeoni_gudgeon': 'Microphysogobio jeoni', 'kr_longnose_barbel': 'Hemibarbus longirostris',
 'kr_barbel_steed': 'Hemibarbus labeo', 'kr_loach': 'Misgurnus anguillicaudatus', 'kr_muddy_loach': 'Paramisgurnus dabryanus', 'kr_eight_barbel_loach': 'Lefua costata',
 'kr_mud_minnow': 'Barbatula toni', 'kr_oil_shiner': 'Cobitis hankugensis', 'kr_spotline_loach': 'Cobitis lutheri', 'kr_spined_loach': 'Iksookimia koreensis',
 'kr_south_loach': 'Iksookimia hugowolfeldi', 'kr_longbody_loach': 'Iksookimia longicorpa', 'kr_koreocobitis': 'Koreocobitis rotundicaudata', 'kr_niwaella': 'Kichulchoia multifasciata',
 'kr_goby': 'Rhinogobius brunneus', 'kr_goby_rhinogobius': 'Rhinogobius giurinus', 'kr_dark_goby': 'Tridentiger brevispinis', 'kr_floating_goby': 'Gymnogobius urotaenia',
 'kr_dark_sleeper': 'Odontobutis platycephala', 'kr_spotted_sleeper': 'Odontobutis interrupta', 'kr_catfish': 'Silurus asotus', 'kr_yellowhead_catfish': 'Tachysurus fulvidraco',
 'kr_korean_bullhead': 'Pseudobagrus koreanus', 'kr_torrent_catfish': 'Liobagrus andersoni', 'kr_south_torrent_catfish': 'Liobagrus mediadiposalis', 'kr_mandarin': 'Coreoperca herzi',
 'kr_ssogari': 'Siniperca scherzeri', 'kr_snakehead': 'Channa argus', 'kr_paradise_fish': 'Macropodus ocellatus', 'kr_medaka': 'Oryzias sinensis'
}
def get(url):
    for a in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=25) as r: return r.read()
        except Exception as e:
            err = e; time.sleep(1.5)
    raise err
def one(item):
    id_, sci = item; res = {'sci': sci, 'photos': []}
    try:
        m = json.loads(get('https://api.gbif.org/v1/species/match?' + urllib.parse.urlencode({'name': sci, 'kingdom': 'Animalia'})))
        key = m.get('speciesKey') or m.get('usageKey'); res['match'] = m.get('matchType'); res['gbif'] = m.get('species') or m.get('canonicalName')
        if not key or m.get('rank') not in ('SPECIES', 'SUBSPECIES'): return id_, res
        q = {'taxonKey': key, 'mediaType': 'StillImage', 'datasetKey': '50c9509d-22c7-4a22-a47d-8c48425ef4a7', 'limit': 40}
        occ = json.loads(get('https://api.gbif.org/v1/occurrence/search?' + urllib.parse.urlencode(q)))
        res['total'] = occ.get('count'); n = 0
        rows = sorted(occ.get('results', []), key=lambda o: 0 if o.get('countryCode') == 'KR' else 1)
        for o in rows:
            if n >= PER: break
            for md in o.get('media', [])[:1]:
                u = md.get('identifier') or ''
                if not u.startswith('https://') or 'amazonaws.com' not in u: continue
                u = u.replace('/original.', '/large.')
                try: data = get(u)
                except Exception: continue
                if len(data) < 15000: continue
                fn = f'{id_}__{n}.jpg'; open(os.path.join(OUT, 'img', fn), 'wb').write(data)
                res['photos'].append({'file': fn, 'license': md.get('license'), 'by': md.get('rightsHolder'), 'ref': md.get('references'), 'country': o.get('countryCode')}); n += 1
    except Exception as e: res['err'] = str(e)[:120]
    return id_, res
meta = {}
with cf.ThreadPoolExecutor(8) as ex:
    for id_, res in ex.map(one, SCI.items()): meta[id_] = res
json.dump(meta, open(os.path.join(OUT, 'meta.json'), 'w'), ensure_ascii=False, indent=1)
print('species', len(meta), 'with photos', sum(1 for v in meta.values() if v['photos']), 'photos', sum(len(v['photos']) for v in meta.values()))
print('no match / none:', [(k, v.get('match'), v.get('total'), v.get('err')) for k, v in meta.items() if not v['photos']])
