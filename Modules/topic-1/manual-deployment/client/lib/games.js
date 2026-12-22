export const CATS = [['all', 'All'], ['quick', 'Quick'], ['brain', 'Brain'], ['classic', 'Classic'], ['luck', 'Luck']];
export const WORDS = { 8: 'Eight', 9: 'Nine', 10: 'Ten', 11: 'Eleven', 12: 'Twelve', 13: 'Thirteen', 14: 'Fourteen', 15: 'Fifteen', 16: 'Sixteen' };

export const GAMES = [
  { id: 'tictactoe', name: 'Tic Tac Toe', tag: 'Three in a row. Cold-blooded.', icon: '✕○', from: '#ff2e93', to: '#ff8a3d', cat: 'classic', time: '1 min', rules: 'Take turns. First to line up three marks wins.' },
  { id: 'rps', name: 'Rock Paper Scissors', tag: 'Read your rival. First to 3.', icon: '✊', from: '#8f3bff', to: '#ff2e93', cat: 'luck', time: '1 min', rules: 'Pick in secret. Both reveal together. First to 3 round wins.' },
  { id: 'numbermatch', name: 'Number Match', tag: '90 seconds. Find the pairs.', icon: '№', from: '#19e3d1', to: '#6a1fd0', cat: 'brain', time: '90 sec', rules: 'Flip two cards. Match a pair to keep your turn. Most pairs in 90 seconds wins.' },
  { id: 'connect4', name: 'Connect Four', tag: 'Drop discs. Trap your rival.', icon: '●●', from: '#ffd166', to: '#ff2e93', cat: 'classic', time: '3 min', rules: 'Drop discs into columns. Connect four in any direction.' },
  { id: 'reaction', name: 'Reaction Duel', tag: 'Wait for green. Be faster.', icon: '⚡', from: '#3dff9a', to: '#19b6e3', cat: 'quick', time: '1 min', rules: 'Tap the moment the pad turns green. Tapping early loses the round. First to 3.' },
  { id: 'typing', name: 'Typing Race', tag: 'Finish the sentence first.', icon: '⌨', from: '#ff8a3d', to: '#ffd166', cat: 'quick', time: '1 min', rules: 'Type the sentence exactly. Mistakes stop your progress until fixed.' },
  { id: 'mathblitz', name: 'Math Blitz', tag: 'Solve fast. Wrong answers cost you.', icon: '∑', from: '#ff2e93', to: '#6a1fd0', cat: 'brain', time: '1 min', rules: 'Answer first to score. A wrong answer locks you out for a moment. First to 7.' },
  { id: 'pig', name: 'Pig Dice', tag: 'Push your luck to 50.', icon: '⚄', from: '#19e3d1', to: '#3dff9a', cat: 'luck', time: '3 min', rules: 'Roll to build a turn total. Roll a 1 and lose it. Hold to bank it. First to 50.' },
  { id: 'molerush', name: 'Mole Rush', tag: 'Whack it before they do.', icon: '🔨', from: '#ffd166', to: '#ff8a3d', cat: 'quick', time: '30 sec', isNew: true, rules: 'Moles pop up for a split second. Tap the hole first to score. 20 moles, most whacks wins.' },
  { id: 'trivia', name: 'Trivia Duel', tag: 'Know it before they do.', icon: '?', from: '#8f3bff', to: '#19e3d1', cat: 'brain', time: '2 min', isNew: true, rules: '10 questions. First correct answer takes the point. A wrong answer locks you out of that question.' },
  { id: 'gomoku', name: 'Five in a Row', tag: 'Line up five. Block theirs.', icon: '5', from: '#ff2e93', to: '#8f3bff', cat: 'classic', time: '4 min', isNew: true, rules: 'Take turns placing stones on a 9×9 board. First to connect five in any direction wins.' },
  { id: 'highlow', name: 'High or Low', tag: 'Call the next card.', icon: '♠', from: '#ffd166', to: '#ff2e93', cat: 'luck', time: '2 min', isNew: true, rules: 'See a card, call whether the next is higher or lower. Correct calls score. First to 7.' },
];
export const gameById = (id) => GAMES.find((g) => g.id === id);
