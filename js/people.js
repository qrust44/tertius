// Who is who. acc is the Czech form after "na" (turn to somebody).
const t = (en, cs) => ({ en, cs });
export default {
  iris: { name: 'Iris', acc: 'Iris', agency: 'Ironhold', role: t('runs the café downstairs', 'má dole kavárnu') },
  theo: { name: 'Theo', acc: 'Thea', agency: 'Sureguard', role: t('lives next door, works with numbers', 'bydlí vedle, dělá s čísly') },
  milo: { name: 'Milo', acc: 'Mila', agency: null, role: t('odd jobs, computers mostly', 'dělá, co se namane, hlavně počítače') },
  dario: { name: 'Dario', acc: 'Daria', agency: 'Pennywatch', role: t('night shifts at the depot', 'chodí na noční do depa') },
  rufus: { name: 'Rufus', acc: 'Rufuse', agency: 'Pennywatch', role: t('carpenter, has the workshop next door', 'truhlář, má vedle dílnu') },
  abel: { name: 'Abel', acc: 'Abela', agency: null, role: t('carries crates at the market', 'nosí bedny na trhu') },
  nora: { name: 'Nora', acc: 'Noru', agency: 'Sureguard', role: t('runs the hotel', 'vede hotel') },
  otis: { name: 'Otis', acc: 'Otise', agency: null, role: t('lives alone by the river', 'žije sám u řeky') },
  vera: { name: 'Vera', acc: 'Veru', agency: null, role: t('judges at Candor', 'soudí v Candoru') },
  magnus: { name: 'Magnus', acc: 'Magnuse', agency: 'Ironhold', role: t('speaks for the agency', 'mluví za agenturu') },
  ada: { name: 'Ada', acc: 'Adu', agency: null, role: t('lives upstairs', 'bydlí nahoře') },
  silas: { name: 'Silas', acc: 'Silase', agency: null, role: t('had this office before you', 'měl tuhle kancelář před tebou') },
};
