"""The small functions that both data files use to write down families, groups and joints."""
def entries(S):
    """S maps a short key to (title, url). Returns the tree, the list of joints, and the functions that fill them."""
    T = []; E = []
    def fam(id, ja='', ro='', en=''): T.append({k: v for k, v in dict(id=id, ja=ja, ro=ro, en=en, groups=[]).items() if v != ''})
    def grp(id, ja='', ro='', en=''): T[-1]['groups'].append({k: v for k, v in dict(id=id, ja=ja, ro=ro, en=en).items() if v != ''})
    def e(id, ja, kana, ro, en, use, how, force, src, also=(), var='', model=True, why='', unsure='', see=None, **more):
        d = dict(id=id, ja=ja, kana=kana, ro=ro, en=en, group=T[-1]['groups'][-1]['id'], also=list(also), use=use, how=how, force=force)
        d = {k: v for k, v in d.items() if v is not None}
        d.update({k: v for k, v in more.items() if v})
        if var: d['variants'] = var
        d['model'] = see or (id if model else None)
        if see: d['shownIn'] = see
        if not d['model']: d['noModel'] = why
        if unsure: d['uncertain'] = unsure
        d['sources'] = [dict(title=S[k][0], url=S[k][1]) for k in src.split()]
        assert d['model'] or why, id
        E.append(d)
    return T, E, fam, grp, e
