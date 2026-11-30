export const lanternCast = {
  Mara: { outfit: 'overalls', top: '#f2a550', pants: '#258077', hairStyle: 'bun', hair: '#652b38', hat: 'cap', hatCol: '#32887f' },
  Keeper: { outfit: 'suit', top: '#ad4b4c', shirt: '#f3d4a4', tie: '#775487', hat: 'fedora', hatCol: '#704a6f', band: '#d59a55', moustache: '#392626' },
  Ferryman: { outfit: 'suit', top: '#326eaa', shirt: '#d8e6d7', tie: '#e7b44d', hat: 'pilot', goatee: '#3d3443' },
  Porter: { outfit: 'overalls', top: '#a46fbd', pants: '#584e80', hat: 'beanie', hatCol: '#b0a552', glasses: 'round' },
  Passenger: { outfit: 'suit', top: '#b47b3f', shirt: '#f1d4a7', tie: '#39868b', hairStyle: 'curly', hair: '#8e4632' },
};

export function drawLanternCast(g, who, opts) {
  g.save();
  g.translate(300, 973);
  g.scale(1.28, 1.28);
  rick(g, lanternCast[who], opts);
  g.restore();
}
