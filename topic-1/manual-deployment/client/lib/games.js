export const GAMES = [
  { id: 'tictactoe', name: 'Tic Tac Toe', tag: 'Three in a row. Cold-blooded.', icon: '✕○', from: '#ff2e93', to: '#ff8a3d', rules: 'Take turns. First to line up three marks wins.' },
  { id: 'rps', name: 'Rock Paper Scissors', tag: 'Read your rival. First to 3.', icon: '✊', from: '#8f3bff', to: '#ff2e93', rules: 'Pick in secret. Both reveal together. First to 3 round wins.' },
  { id: 'numbermatch', name: 'Number Match', tag: '90 seconds. Find the pairs.', icon: '№', from: '#19e3d1', to: '#6a1fd0', rules: 'Flip two cards. Match a pair to keep your turn. Most pairs in 90 seconds wins.' },
  { id: 'connect4', name: 'Connect Four', tag: 'Drop discs. Trap your rival.', icon: '●●', from: '#ffd166', to: '#ff2e93', rules: 'Drop discs into columns. Connect four in any direction.' },
  { id: 'reaction', name: 'Reaction Duel', tag: 'Wait for green. Be faster.', icon: '⚡', from: '#3dff9a', to: '#19b6e3', rules: 'Tap the moment the pad turns green. Tapping early loses the round. First to 3.' },
  { id: 'typing', name: 'Typing Race', tag: 'Finish the sentence first.', icon: '⌨', from: '#ff8a3d', to: '#ffd166', rules: 'Type the sentence exactly. Mistakes stop your progress until fixed.' },
  { id: 'mathblitz', name: 'Math Blitz', tag: 'Solve fast. Wrong answers cost you.', icon: '∑', from: '#ff2e93', to: '#6a1fd0', rules: 'Answer first to score. A wrong answer locks you out for a moment. First to 7.' },
  { id: 'pig', name: 'Pig Dice', tag: 'Push your luck to 50.', icon: '⚄', from: '#19e3d1', to: '#3dff9a', rules: 'Roll to build a turn total. Roll a 1 and lose it. Hold to bank it. First to 50.' },
];
export const gameById = (id) => GAMES.find((g) => g.id === id);
