// Sinhala for the employee screens. English text is the key, so a missing line still shows in English.
const SI = {
  'Employee login': 'සේවක පිවිසුම', 'Username': 'පරිශීලක නාමය', 'Password': 'මුරපදය', 'Log in': 'පිවිසෙන්න', 'Checking…': 'පරීක්ෂා කරමින්…', 'Log out': 'ඉවත් වන්න', 'Employee': 'සේවක',
  'Enter the goods you give to shops today.': 'අද කඩවලට දෙන බඩු මෙහි ඇතුළත් කරන්න.', 'Forgot your password? Ask the Tango admin for a new one.': 'මුරපදය අමතකද? අලුත් මුරපදයක් Tango පරිපාලකගෙන් ඉල්ලන්න.',
  'Loading…': 'පූරණය වෙමින්…', 'Try again': 'නැවත උත්සාහ කරන්න', 'Save': 'සුරකින්න', 'Cancel': 'අවලංගු කරන්න', 'Saving…': 'සුරකිමින්…', 'Close': 'වසන්න',
  'Change password': 'මුරපදය වෙනස් කරන්න', 'Password now': 'දැන් ඇති මුරපදය', 'New password (8 or more characters)': 'අලුත් මුරපදය (අකුරු 8ක් හෝ වැඩි)',
  'Sold today': 'අද විකුණූ ප්‍රමාණය', 'packets': 'පැකට්', 'packet': 'පැකට්', 'Total weight': 'මුළු බර', 'Cash in hand': 'අතේ ඇති මුදල්', 'Given on credit': 'ණයට දුන් මුදල', 'Shops': 'කඩ', 'Shops visited': 'ගිය කඩ',
  "Today's route": 'අද ගමන් මාර්ගය', 'No route for today. You can still pick any of your shops.': 'අදට ගමන් මාර්ගයක් නැත. ඔබේ ඕනෑම කඩයක් තෝරන්න පුළුවන්.', 'Next': 'ඊළඟ', 'Vehicle': 'වාහනය', 'All my shops': 'මගේ සියලුම කඩ', 'Find a shop': 'කඩයක් සොයන්න', 'No shops yet. Add the first one.': 'තවම කඩ නැත. පළමු කඩය එක් කරන්න.', 'No shop has that name.': 'ඒ නමින් කඩයක් නැත.',
  'Add a shop': 'කඩයක් එක් කරන්න', 'Shop name': 'කඩයේ නම', 'Owner name': 'හිමිකරුගේ නම', 'Phone': 'දුරකථන අංකය', 'Area or town': 'ප්‍රදේශය හෝ නගරය', 'Address': 'ලිපිනය', 'Route': 'ගමන් මාර්ගය', 'No route': 'ගමන් මාර්ගයක් නැත',
  'Done today': 'අද අවසන්', 'Owes': 'ණය', 'Give goods': 'බඩු දෙන්න', 'Collect credit': 'ණය මුදල් ගන්න', 'left': 'ඉතිරියි', 'kg': 'කි.ග්‍රෑ.', 'g packet': 'ග්‍රෑම් පැකට්', 'Loose, by kilo': 'කිලෝ ගණනින්', 'each': 'එකක්', 'per kilo': 'කිලෝවක්',
  'Total': 'එකතුව', 'How did the shop pay?': 'කඩය ගෙවුවේ කොහොමද?', 'All cash': 'සියල්ල මුදලින්', 'All credit': 'සියල්ල ණයට', 'Part cash': 'කොටසක් මුදලින්', 'Cash received': 'ලැබුණු මුදල', 'On credit': 'ණයට', 'Save sale': 'විකුණුම සුරකින්න', 'Amount received': 'ලැබුණු මුදල', 'This shop owes': 'මේ කඩයේ ණය', 'Save payment': 'ගෙවීම සුරකින්න',
  "Today's sales": 'අද විකුණුම්', 'Nothing sold yet today.': 'අද තවම කිසිවක් විකුණා නැත.', 'Cash': 'මුදල්', 'Credit': 'ණය', 'Credit collected': 'එකතු කළ ණය', 'Cancel this sale?': 'මේ විකුණුම අවලංගු කරනවාද?', 'The goods go back to the stock.': 'බඩු නැවත තොගයට එකතු වේ.', 'Yes, cancel it': 'ඔව්, අවලංගු කරන්න', 'Keep it': 'එපා, තියන්න', 'Out of stock': 'තොග අවසන්', 'No goods to sell yet.': 'තවම විකිණීමට බඩු නැත.',
  'Today': 'අද', 'My shops': 'මගේ කඩ', 'Sales': 'විකුණුම්', 'Account': 'ගිණුම', 'Language': 'භාෂාව', 'Press and hold the red button to confirm.': 'තහවුරු කිරීමට රතු බොත්තම ඔබාගෙන සිටින්න.',
  'Fewer': 'අඩු කරන්න', 'More': 'වැඩි කරන්න',
};
const ERR = {
  wrong: 'පරිශීලක නාමය හෝ මුරපදය වැරදියි.', wait: 'වැරදි උත්සාහයන් වැඩියි. මිනිත්තු 15කින් නැවත උත්සාහ කරන්න.', missing: 'කරුණාකර හිස් තැන් පුරවන්න.', amount: 'නිවැරදි ප්‍රමාණයක් ඇතුළත් කරන්න.', empty: 'කඩයට දුන් බඩු ඇතුළත් කරන්න.', cash: 'ලැබුණු මුදල එකතුවට වඩා වැඩියි.',
  stock: 'තොගයේ ප්‍රමාණවත් තරම් බඩු නැත.', owes: 'මේ මුදල කඩයේ ණයට වඩා වැඩියි.', paid: 'කඩය මේ ණයෙන් කොටසක් ගෙවා ඇත. පරිපාලකට කියන්න.', gone: 'මෙය සොයාගත නොහැක. පිටුව නැවත පූරණය කරන්න.', password: 'අකුරු 8ක් හෝ වැඩි මුරපදයක් යොදන්න.',
};
export const words = (lang) => (k) => (lang === 'si' && SI[k]) || k;
export const errWords = (lang, errText) => (e) => {
  if (lang !== 'si') return errText(e);
  const d = e?.response?.data; if (!d) return 'සේවාදායකයට සම්බන්ධ විය නොහැක. අන්තර්ජාලය පරීක්ෂා කර නැවත උත්සාහ කරන්න.';
  const more = d.left !== undefined ? ` ඉතිරි: ${d.left}` : d.owes !== undefined ? ` ණය: Rs ${d.owes}` : '';
  return (ERR[d.code] || 'යම් වැරදීමක් සිදු විය. නැවත උත්සාහ කරන්න.') + more;
};
