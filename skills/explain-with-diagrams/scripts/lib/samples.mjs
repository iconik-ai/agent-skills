// Small specs for the self-test: one per kind, plus broken ones the checker must catch.
export const GOOD = {
  system: {
    kind: 'system', question: 'Where does a bakery web order go after the customer pays?',
    nodes: [
      { id: 'shop', label: 'Customer', type: 'actor' },
      { id: 'web', label: 'Order website', group: 'app' },
      { id: 'api', label: 'Orders service', group: 'app' },
      { id: 'q', label: 'Kitchen queue', type: 'queue', group: 'app' },
      { id: 'oven', label: 'Kitchen screen', group: 'app' },
      { id: 'db', label: 'Orders database', type: 'store' },
      { id: 'pay', label: 'Card processor', type: 'external' },
    ],
    edges: [
      { from: 'shop', to: 'web', label: 'places order' },
      { from: 'web', to: 'api', label: 'POST order' },
      { from: 'api', to: 'q', label: 'publish', style: 'async' },
      { from: 'q', to: 'oven', label: 'shows ticket', style: 'async' },
      { from: 'api', to: 'db', label: 'insert row' },
      { from: 'api', to: 'pay', label: 'charge card' },
    ],
    groups: [{ id: 'app', label: 'Bakery app (one deployment)' }],
  },
  process: {
    kind: 'process', question: 'How does a library renew a loan?',
    nodes: [
      { id: 'ask', label: 'Member asks to renew', type: 'start' },
      { id: 'hold', label: 'Someone else waiting?', type: 'decision' },
      { id: 'extend', label: 'Extend due date by two weeks' },
      { id: 'mail', label: 'Email new due date' },
      { id: 'done', label: 'Renewed', type: 'end' },
      { id: 'no', label: 'Ask member to return the book' },
      { id: 'back', label: 'Not renewed', type: 'end' },
    ],
    edges: [
      { from: 'ask', to: 'hold' }, { from: 'hold', to: 'extend', label: 'no' },
      { from: 'extend', to: 'mail' }, { from: 'mail', to: 'done' },
      { from: 'hold', to: 'no', label: 'yes' }, { from: 'no', to: 'back' },
    ],
  },
  sequence: {
    kind: 'sequence', question: 'What happens when a guest books a table by phone?',
    participants: [{ id: 'g', label: 'Guest', type: 'actor' }, { id: 'h', label: 'Host' }, { id: 'b', label: 'Booking book', type: 'store' }],
    messages: [
      { from: 'g', to: 'h', label: 'Table for four at 19:30?' },
      { from: 'h', to: 'b', label: 'check free tables' },
      { from: 'b', to: 'h', label: 'table 6 is free', style: 'reply' },
      { wait: 'host writes the booking' },
      { from: 'h', to: 'g', label: 'Booked, table 6', style: 'reply' },
      { from: 'h', to: 'h', label: 'add reminder' },
    ],
    frames: [{ type: 'opt', label: 'if the guest asks', from: 5, to: 5 }],
  },
  states: {
    kind: 'states', question: 'Where can a ferry ticket be in its life?',
    nodes: [
      { id: 'i', type: 'initial' }, { id: 'held', label: 'Held' }, { id: 'paid', label: 'Paid' },
      { id: 'used', label: 'Used', type: 'final' }, { id: 'lapsed', label: 'Lapsed', type: 'final' }, { id: 'refunded', label: 'Refunded', type: 'final' },
    ],
    edges: [
      { from: 'i', to: 'held', label: 'seat picked' }, { from: 'held', to: 'paid', label: 'payment ok' },
      { from: 'paid', to: 'used', label: 'scanned at gate' }, { from: 'held', to: 'lapsed', label: '15 min, no payment' },
      { from: 'paid', to: 'refunded', label: 'sailing cancelled' }, { from: 'held', to: 'held', label: 'retry card' },
    ],
  },
  data: {
    kind: 'data', question: 'How does a library record loans?',
    groups: [{ id: 'cat', label: 'Catalogue' }, { id: 'lend', label: 'Lending' }],
    entities: [
      { id: 'books', group: 'cat', fields: [{ name: 'id', type: 'int', key: 'PK' }, { name: 'title', type: 'text' }] },
      { id: 'members', group: 'lend', fields: [{ name: 'id', type: 'int', key: 'PK' }, { name: 'name', type: 'text' }] },
      { id: 'loans', group: 'lend', fields: [{ name: 'id', type: 'int', key: 'PK' }, { name: 'book_id', type: 'int', key: 'FK', ref: 'books.id' }, { name: 'member_id', type: 'int', key: 'FK', ref: 'members.id' }, { name: 'due', type: 'date' }] },
    ],
  },
  hierarchy: {
    kind: 'hierarchy', question: 'Where does a household budget go?', illustrative: 'Illustrative categories',
    root: { label: 'Monthly budget', children: [
      { label: 'Home', children: [{ label: 'Rent' }, { label: 'Energy' }] },
      { label: 'Food', children: [{ label: 'Groceries' }, { label: 'Eating out' }] },
      { label: 'Savings' },
    ] },
  },
  timeline: {
    kind: 'timeline', question: 'What happened during the ferry booking outage?', illustrative: 'Illustrative times',
    lanes: [{ id: 'mon', label: 'Monitoring' }, { id: 'team', label: 'On-call team' }],
    events: [
      { lane: 'mon', at: '09:02', label: 'Error alert' },
      { lane: 'team', at: '09:06', label: 'Acknowledged' },
      { lane: 'team', at: '09:10', end: '09:41', label: 'Rolling back release' },
      { lane: 'mon', at: '09:44', label: 'All clear' },
    ],
  },
  // denser cases kept from review: a payment life cycle with a retry loop and a 12-table model
  payment: {
    kind: 'states', question: 'Where can a card payment be?', _maxCross: 2,
    nodes: [
      { id: 'i', type: 'initial' }, { id: 'created', label: 'Created' }, { id: 'auth', label: 'Authorising' },
      { id: 'authorised', label: 'Authorised' }, { id: 'captured', label: 'Captured' }, { id: 'settled', label: 'Settled', type: 'final' },
      { id: 'declined', label: 'Declined', type: 'final' }, { id: 'voided', label: 'Voided', type: 'final' },
      { id: 'refunded', label: 'Refunded', type: 'final' }, { id: 'disputed', label: 'Disputed' },
    ],
    edges: [
      { from: 'i', to: 'created', label: 'checkout' }, { from: 'created', to: 'auth', label: 'submit' },
      { from: 'auth', to: 'authorised', label: 'bank says yes' }, { from: 'auth', to: 'declined', label: 'bank says no' },
      { from: 'auth', to: 'auth', label: 'timeout, retry' }, { from: 'authorised', to: 'captured', label: 'ship order' },
      { from: 'authorised', to: 'voided', label: 'cancel' }, { from: 'captured', to: 'settled', label: 'payout' },
      { from: 'captured', to: 'refunded', label: 'refund' }, { from: 'captured', to: 'disputed', label: 'chargeback' },
      { from: 'disputed', to: 'captured', label: 'won' }, { from: 'disputed', to: 'refunded', label: 'lost' },
    ],
  },
  library: {
    kind: 'data', question: 'How does the library app store books, members and loans?',
    groups: [{ id: 'cat', label: 'Catalogue' }, { id: 'mem', label: 'Members' }, { id: 'lend', label: 'Lending' }],
    entities: [
      { id: 'authors', group: 'cat', fields: [{ name: 'id', type: 'serial', key: 'PK' }, { name: 'name', type: 'text' }] },
      { id: 'books', group: 'cat', fields: [{ name: 'id', type: 'serial', key: 'PK' }, { name: 'title', type: 'text' }] },
      { id: 'book_authors', group: 'cat', type: 'junction', fields: [{ name: 'book_id', type: 'int', key: 'PK FK', ref: 'books.id' }, { name: 'author_id', type: 'int', key: 'PK FK', ref: 'authors.id' }] },
      { id: 'branches', group: 'mem', fields: [{ name: 'id', type: 'serial', key: 'PK' }, { name: 'name', type: 'text' }] },
      { id: 'members', group: 'mem', fields: [{ name: 'id', type: 'serial', key: 'PK' }, { name: 'branch_id', type: 'int', key: 'FK', ref: 'branches.id' }] },
      { id: 'staff', group: 'mem', fields: [{ name: 'id', type: 'serial', key: 'PK' }, { name: 'branch_id', type: 'int', key: 'FK', ref: 'branches.id' }] },
      { id: 'copies', group: 'lend', fields: [{ name: 'id', type: 'serial', key: 'PK' }, { name: 'book_id', type: 'int', key: 'FK', ref: 'books.id' }, { name: 'branch_id', type: 'int', key: 'FK', ref: 'branches.id' }] },
      { id: 'loans', group: 'lend', fields: [{ name: 'id', type: 'serial', key: 'PK' }, { name: 'copy_id', type: 'int', key: 'FK', ref: 'copies.id' }, { name: 'member_id', type: 'int', key: 'FK', ref: 'members.id' }] },
      { id: 'fines', group: 'lend', fields: [{ name: 'id', type: 'serial', key: 'PK' }, { name: 'loan_id', type: 'int', key: 'FK', ref: 'loans.id' }, { name: 'amount', type: 'numeric(8,2)', note: 'in the branch currency' }] },
    ],
  },
};

// [spec, error code the validator must report]
export const BAD = [
  [{ kind: 'system', nodes: [{ id: 'a' }, { id: 'a' }], edges: [{ from: 'a', to: 'a' }] }, 'duplicate-id'],
  [{ kind: 'system', nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'c' }] }, 'unknown-node'],
  [{ kind: 'process', nodes: [{ id: 'a' }, { id: 'b', type: 'end' }], edges: [{ from: 'a', to: 'b' }] }, 'no-start'],
  [{ kind: 'states', nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }] }, 'stuck-state'],
  [{ kind: 'data', entities: [{ id: 't', fields: [{ name: 'x', ref: 'u.id' }] }] }, 'missing-field'],
  [{ kind: 'system', nodes: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], edges: [{ from: 'a', to: 'b' }] }, 'unconnected'],
  [{ kind: 'states', nodes: [{ id: 'i', type: 'initial' }, { id: 'a' }, { id: 'x' }, { id: 'y', type: 'final' }], edges: [{ from: 'i', to: 'a' }, { from: 'a', to: 'y' }, { from: 'x', to: 'x' }, { from: 'x', to: 'y' }] }, 'unreachable'],
  [{ kind: 'process', nodes: [{ id: 's', type: 'start' }, { id: 'a' }, { id: 'b' }, { id: 'e', type: 'end' }], edges: [{ from: 's', to: 'e' }, { from: 'a', to: 'b' }, { from: 'b', to: 'a' }, { from: 'b', to: 'e' }] }, 'unreachable'],
  [{ kind: 'system', nodes: [{ id: 'a', group: 'nope' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }] }, 'unknown-group'],
  [{ kind: 'system', repo: { commit: 'main' }, nodes: [{ id: 'a' }, { id: 'b' }], edges: [{ from: 'a', to: 'b' }] }, 'bad-commit'],
  [{ kind: 'sequence', participants: [{ id: 'a' }, { id: 'b' }], messages: [{ from: 'a', to: 'b' }, { from: 'b', to: 'a' }, { from: 'a', to: 'b' }], frames: [{ type: 'loop', label: 'x', from: 0, to: 1 }, { type: 'opt', label: 'y', from: 1, to: 2 }] }, 'frame-overlap'],
];
