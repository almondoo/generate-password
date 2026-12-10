import {
  ArrowDownAZ,
  ArrowLeftRight,
  Binary,
  BookOpen,
  Braces,
  CaseSensitive,
  Clock,
  Code,
  Database,
  FileArchive,
  FileCode2,
  FileDigit,
  FileJson,
  FileText,
  Fingerprint,
  GitCompareArrows,
  Globe,
  Hash,
  ImageIcon,
  Key,
  KeyRound,
  Languages,
  Link2,
  Monitor,
  Network,
  Palette,
  Percent,
  QrCode,
  Regex,
  Replace,
  Search,
  TicketCheck,
  type LucideIcon,
} from 'lucide-react';

export interface Tool {
  href: string;
  label: string;
  description: string;
  category: string;
  icon: LucideIcon;
  keywords: string[];
}

// ツールの単一レジストリ。サイドバー・シート・コマンドパレット・パンくずがここを参照する。
export const tools: Tool[] = [
  // 生成
  { href: '/', label: 'パスワード', description: '強度や文字種を指定してパスワードを生成', category: '生成', icon: Key, keywords: ['password', 'pass', 'パスワード'] },
  { href: '/uuid', label: 'UUID', description: 'UUID（v4 など）をまとめて生成', category: '生成', icon: Fingerprint, keywords: ['uuid', 'guid', 'id'] },
  { href: '/ulid', label: 'ULID', description: '時刻順にソートできる ULID を生成', category: '生成', icon: Clock, keywords: ['ulid', 'id', 'sortable'] },
  { href: '/pin', label: 'PIN', description: '数字だけの PIN コードを生成', category: '生成', icon: Hash, keywords: ['pin', 'number', 'code', '暗証番号'] },
  { href: '/token', label: 'トークン', description: 'API キー向けのランダムトークンを生成', category: '生成', icon: TicketCheck, keywords: ['token', 'random', 'api key', 'secret'] },
  { href: '/passphrase', label: 'パスフレーズ', description: '単語を連ねた覚えやすいパスフレーズを生成', category: '生成', icon: BookOpen, keywords: ['passphrase', 'words', 'diceware'] },
  { href: '/lorem-ipsum', label: 'Lorem Ipsum', description: 'ダミーテキストを段落・文・単語単位で生成', category: '生成', icon: FileText, keywords: ['lorem', 'ipsum', 'dummy', 'ダミー'] },

  // エンコード/デコード
  { href: '/base64', label: 'Base64', description: 'テキストを Base64 に変換・復元', category: 'エンコード/デコード', icon: ArrowLeftRight, keywords: ['base64', 'encode', 'decode'] },
  { href: '/url-encode', label: 'URLエンコード', description: 'URL のパーセントエンコード・デコード', category: 'エンコード/デコード', icon: Link2, keywords: ['url', 'encode', 'percent', 'uri'] },
  { href: '/jwt', label: 'JWT', description: 'JWT のヘッダーとペイロードをデコード', category: 'エンコード/デコード', icon: KeyRound, keywords: ['jwt', 'token', 'jws', 'bearer'] },
  { href: '/hash', label: 'ハッシュ', description: 'SHA や MD5 などのハッシュ値を計算', category: 'エンコード/デコード', icon: FileDigit, keywords: ['hash', 'sha', 'sha256', 'md5', 'digest'] },
  { href: '/html-entity', label: 'HTMLエンティティ', description: 'HTML の特殊文字をエスケープ・復元', category: 'エンコード/デコード', icon: Code, keywords: ['html', 'entity', 'escape', 'unescape'] },
  { href: '/unicode', label: 'Unicode', description: 'テキストと Unicode エスケープを相互変換', category: 'エンコード/デコード', icon: Languages, keywords: ['unicode', 'escape', 'codepoint', 'utf'] },
  { href: '/hex-text', label: 'HEX/テキスト', description: 'テキストと 16 進数表記を相互変換', category: 'エンコード/デコード', icon: Binary, keywords: ['hex', 'text', 'hexadecimal', '16進数'] },
  { href: '/gzip', label: 'GZIP', description: 'テキストを GZIP 圧縮・展開', category: 'エンコード/デコード', icon: FileArchive, keywords: ['gzip', 'compress', 'zip', '圧縮'] },

  // 変換/フォーマット
  { href: '/json', label: 'JSON整形', description: 'JSON を整形・圧縮・検証', category: '変換/フォーマット', icon: Braces, keywords: ['json', 'format', 'pretty', 'minify', 'seikei'] },
  { href: '/unix-time', label: 'Unix時間変換', description: 'Unix タイムスタンプと日時を相互変換', category: '変換/フォーマット', icon: Clock, keywords: ['unix', 'time', 'timestamp', 'epoch', 'date'] },
  { href: '/json-convert', label: 'JSON 変換', description: 'JSON と YAML・CSV・XML・TOML を相互変換', category: '変換/フォーマット', icon: FileJson, keywords: ['json', 'yaml', 'csv', 'xml', 'toml', 'convert'] },
  { href: '/sql-format', label: 'SQL整形', description: 'SQL クエリを読みやすく整形', category: '変換/フォーマット', icon: Database, keywords: ['sql', 'format', 'query', 'database'] },
  { href: '/xml-format', label: 'XML整形', description: 'XML を読みやすくインデント整形', category: '変換/フォーマット', icon: FileCode2, keywords: ['xml', 'format', 'pretty'] },
  { href: '/number-base', label: '数値基数変換', description: '2・8・10・16 進数などを相互変換', category: '変換/フォーマット', icon: Binary, keywords: ['number', 'base', 'radix', 'binary', 'hex', 'octal', '進数'] },
  { href: '/case-convert', label: 'ケース変換', description: 'camelCase・snake_case などへ変換', category: '変換/フォーマット', icon: CaseSensitive, keywords: ['case', 'camel', 'snake', 'kebab', 'pascal'] },
  { href: '/color-convert', label: '色変換', description: 'HEX・RGB・HSL を相互変換', category: '変換/フォーマット', icon: Palette, keywords: ['color', 'colour', 'hex', 'rgb', 'hsl', 'iro'] },

  // テスト/検証
  { href: '/regex-test', label: '正規表現', description: '正規表現をテストしてマッチを確認', category: 'テスト/検証', icon: Regex, keywords: ['regex', 'regexp', 'regular expression', 'seiki'] },
  { href: '/jsonpath', label: 'JSONPath', description: 'JSONPath 式で JSON から値を抽出', category: 'テスト/検証', icon: Search, keywords: ['jsonpath', 'json', 'query', 'path'] },
  { href: '/cron', label: 'Cron式', description: 'Cron 式の解析と次回実行時刻の確認', category: 'テスト/検証', icon: Clock, keywords: ['cron', 'schedule', 'crontab', 'job'] },

  // テキスト
  { href: '/diff', label: 'diff比較', description: '2 つのテキストの差分を表示', category: 'テキスト', icon: GitCompareArrows, keywords: ['diff', 'compare', 'difference', 'hikaku'] },
  { href: '/char-count', label: '文字数カウント', description: '文字数・単語数・行数・バイト数を数える', category: 'テキスト', icon: CaseSensitive, keywords: ['count', 'character', 'length', 'words', 'moji'] },
  { href: '/markdown-preview', label: 'Markdown', description: 'Markdown をリアルタイムでプレビュー', category: 'テキスト', icon: BookOpen, keywords: ['markdown', 'md', 'preview'] },
  { href: '/text-sort', label: 'テキストソート', description: '行を並べ替え・重複を削除', category: 'テキスト', icon: ArrowDownAZ, keywords: ['sort', 'order', 'unique', 'dedupe'] },
  { href: '/text-replace', label: 'テキスト置換', description: '文字列や正規表現でまとめて置換', category: 'テキスト', icon: Replace, keywords: ['replace', 'find', 'substitute', 'chikan'] },

  // ネットワーク
  { href: '/ipv4-subnet', label: 'IPv4サブネット', description: 'CIDR からサブネット情報を計算', category: 'ネットワーク', icon: Network, keywords: ['ipv4', 'subnet', 'cidr', 'netmask', 'network'] },
  { href: '/ip-convert', label: 'IPアドレス変換', description: 'IP アドレスを 10 進・2 進・16 進へ変換', category: 'ネットワーク', icon: Globe, keywords: ['ip', 'address', 'convert', 'ipv4', 'ipv6'] },
  { href: '/http-status', label: 'HTTPステータス', description: 'HTTP ステータスコードの意味を検索', category: 'ネットワーク', icon: FileText, keywords: ['http', 'status', 'code', '404', '500', 'response'] },
  { href: '/user-agent', label: 'User-Agent', description: 'User-Agent 文字列を解析', category: 'ネットワーク', icon: Monitor, keywords: ['user-agent', 'ua', 'browser', 'device'] },

  // ツール
  { href: '/qrcode', label: 'QRコード', description: 'テキストや URL から QR コードを生成', category: 'ツール', icon: QrCode, keywords: ['qr', 'qrcode', 'barcode'] },
  { href: '/color-picker', label: 'カラーピッカー', description: '色を選んで各形式のコードを取得', category: 'ツール', icon: Palette, keywords: ['color', 'picker', 'colour', 'palette'] },
  { href: '/base64-image', label: 'Base64画像', description: '画像と Base64 データ URI を相互変換', category: 'ツール', icon: ImageIcon, keywords: ['base64', 'image', 'data uri', 'gazo'] },
  { href: '/ogp-preview', label: 'OGPプレビュー', description: 'OGP メタ情報の見え方をプレビュー', category: 'ツール', icon: Globe, keywords: ['ogp', 'og', 'open graph', 'twitter', 'meta', 'seo'] },
  { href: '/percent-calc', label: 'パーセント計算', description: '割合・増減率・パーセント値を計算', category: 'ツール', icon: Percent, keywords: ['percent', 'percentage', 'ratio', 'calc', 'wariai'] },
];

export interface ToolCategory {
  label: string;
  items: Tool[];
}

// カテゴリの出現順を保ったグルーピング
export const toolCategories: ToolCategory[] = tools.reduce<ToolCategory[]>((acc, tool) => {
  const found = acc.find((c) => c.label === tool.category);
  if (found) found.items.push(tool);
  else acc.push({ label: tool.category, items: [tool] });
  return acc;
}, []);

export const findToolByPath = (pathname: string | null): Tool | undefined => {
  if (!pathname) return undefined;
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return tools.find((t) => t.href === normalized);
};

// 検索スコア: ラベル前方一致 > ラベル部分一致 > キーワード > 説明（0 は不一致）
export const scoreTool = (tool: Tool, query: string): number => {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const label = tool.label.toLowerCase();
  if (label.startsWith(q)) return 4;
  if (label.includes(q)) return 3;
  if (tool.keywords.some((k) => k.toLowerCase().includes(q))) return 2;
  if (tool.description.toLowerCase().includes(q)) return 1;
  return 0;
};

export const searchTools = (query: string): Tool[] => {
  if (!query.trim()) return tools;
  return tools
    .map((tool, index) => ({ tool, index, score: scoreTool(tool, query) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((r) => r.tool);
};
