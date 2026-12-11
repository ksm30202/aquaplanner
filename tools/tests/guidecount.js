// Counts on a guide page, derived from its cards, so adding species needs no test edit.
module.exports = function guideCounts(g) {
  const cnt = (c) => (g.match(new RegExp('class="card g" id="[^"]*" data-cat="' + c + '"', 'g')) || []).length;
  const all = (g.match(/class="card g"/g) || []).length, an = all - cnt('plant') - cnt('hardscape');
  const num = (c) => +((g.match(new RegExp('data-cat="' + c + '">[^<]*<small>(\\d+)<')) || [])[1]);
  const said = new RegExp('(^|[^0-9])' + an + '(종|種| animals)').test(g);
  return { all, an, cnt, num, said, ok: num('all') === all && num('tropical') === cnt('tropical') && num('world_native') === cnt('world_native') && said };
};
