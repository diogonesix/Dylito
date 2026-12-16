/**
 * Dylito - Aprender Brincando | Banco de Palavras Centralizado
 *
 * Estrutura de cada registro:
 *   { word: 'palavra', syllables: ['pa', 'la', 'vra'], emoji: '🧩', level: 1 }
 *
 * Critérios de classificação:
 *   level 1: Base canônica (sílabas simples consoante-vogal CV e correspondência direta som-letra).
 *   level 2: Sílabas complexas (sílabas travadas CVC, encontros consonantais CCV, dígrafos e acentos).
 *   level 3: Irregularidades ortográficas (H inicial mudo, alternâncias S/Z, X/CH e G/J).
 *
 * Como adicionar novas palavras:
 *   Insira um novo objeto no bloco do nível correspondente seguindo o formato acima,
 *   garantindo que a junção exata de `syllables` corresponda a `word`, ou utilize a
 *   função auxiliar `adicionarPalavrasAoBanco([...])` em tempo de execução.
 */

const NIVEIS_PALAVRAS = {
    1: { id: 1, nome: 'Nível 1', descricao: 'Base canônica (sílabas simples CV)' },
    2: { id: 2, nome: 'Nível 2', descricao: 'Sílabas complexas (CVC, CCV, dígrafos e acentos)' },
    3: { id: 3, nome: 'Nível 3', descricao: 'Irregularidades (H inicial, S/Z, X/CH e G/J)' }
};

const BANCO_PALAVRAS = [
    // =========================================================================
    // NÍVEL 1: BASE CANÔNICA (120 palavras)
    // =========================================================================
    { word: 'bola', syllables: ['bo', 'la'], emoji: '⚽', level: 1 },
    { word: 'pato', syllables: ['pa', 'to'], emoji: '🦆', level: 1 },
    { word: 'sapo', syllables: ['sa', 'po'], emoji: '🐸', level: 1 },
    { word: 'pipoca', syllables: ['pi', 'po', 'ca'], emoji: '🍿', level: 1 },
    { word: 'macaco', syllables: ['ma', 'ca', 'co'], emoji: '🐵', level: 1 },
    { word: 'banana', syllables: ['ba', 'na', 'na'], emoji: '🍌', level: 1 },
    { word: 'gato', syllables: ['ga', 'to'], emoji: '🐱', level: 1 },
    { word: 'dado', syllables: ['da', 'do'], emoji: '🎲', level: 1 },
    { word: 'vaca', syllables: ['va', 'ca'], emoji: '🐮', level: 1 },
    { word: 'bolo', syllables: ['bo', 'lo'], emoji: '🎂', level: 1 },
    { word: 'cama', syllables: ['ca', 'ma'], emoji: '🛏️', level: 1 },
    { word: 'foca', syllables: ['fo', 'ca'], emoji: '🦭', level: 1 },
    { word: 'lobo', syllables: ['lo', 'bo'], emoji: '🐺', level: 1 },
    { word: 'moto', syllables: ['mo', 'to'], emoji: '🏍️', level: 1 },
    { word: 'vela', syllables: ['ve', 'la'], emoji: '🕯️', level: 1 },
    { word: 'bala', syllables: ['ba', 'la'], emoji: '🍬', level: 1 },
    { word: 'bota', syllables: ['bo', 'ta'], emoji: '🥾', level: 1 },
    { word: 'fada', syllables: ['fa', 'da'], emoji: '🧚', level: 1 },
    { word: 'lata', syllables: ['la', 'ta'], emoji: '🥫', level: 1 },
    { word: 'mala', syllables: ['ma', 'la'], emoji: '🧳', level: 1 },
    { word: 'mapa', syllables: ['ma', 'pa'], emoji: '🗺️', level: 1 },
    { word: 'pipa', syllables: ['pi', 'pa'], emoji: '🪁', level: 1 },
    { word: 'roda', syllables: ['ro', 'da'], emoji: '🛞', level: 1 },
    { word: 'sopa', syllables: ['so', 'pa'], emoji: '🍲', level: 1 },
    { word: 'tomate', syllables: ['to', 'ma', 'te'], emoji: '🍅', level: 1 },
    { word: 'panela', syllables: ['pa', 'ne', 'la'], emoji: '🍳', level: 1 },
    { word: 'boca', syllables: ['bo', 'ca'], emoji: '👄', level: 1 },
    { word: 'dedo', syllables: ['de', 'do'], emoji: '👆', level: 1 },
    { word: 'fogo', syllables: ['fo', 'go'], emoji: '🔥', level: 1 },
    { word: 'rato', syllables: ['ra', 'to'], emoji: '🐭', level: 1 },
    { word: 'cavalo', syllables: ['ca', 'va', 'lo'], emoji: '🐴', level: 1 },
    { word: 'camelo', syllables: ['ca', 'me', 'lo'], emoji: '🐪', level: 1 },
    { word: 'tucano', syllables: ['tu', 'ca', 'no'], emoji: '🦜', level: 1 },
    { word: 'pirata', syllables: ['pi', 'ra', 'ta'], emoji: '🏴‍☠️', level: 1 },
    { word: 'caneta', syllables: ['ca', 'ne', 'ta'], emoji: '🖊️', level: 1 },
    { word: 'boneca', syllables: ['bo', 'ne', 'ca'], emoji: '🪆', level: 1 },
    { word: 'batata', syllables: ['ba', 'ta', 'ta'], emoji: '🥔', level: 1 },
    { word: 'pepino', syllables: ['pe', 'pi', 'no'], emoji: '🥒', level: 1 },
    { word: 'salada', syllables: ['sa', 'la', 'da'], emoji: '🥗', level: 1 },
    { word: 'menino', syllables: ['me', 'ni', 'no'], emoji: '👦', level: 1 },
    { word: 'menina', syllables: ['me', 'ni', 'na'], emoji: '👧', level: 1 },
    { word: 'sapato', syllables: ['sa', 'pa', 'to'], emoji: '👞', level: 1 },
    { word: 'bigode', syllables: ['bi', 'go', 'de'], emoji: '🧔', level: 1 },
    { word: 'sacola', syllables: ['sa', 'co', 'la'], emoji: '🛍️', level: 1 },
    { word: 'peteca', syllables: ['pe', 'te', 'ca'], emoji: '🏸', level: 1 },
    { word: 'novelo', syllables: ['no', 've', 'lo'], emoji: '🧶', level: 1 },
    { word: 'palito', syllables: ['pa', 'li', 'to'], emoji: '🥢', level: 1 },
    { word: 'limonada', syllables: ['li', 'mo', 'na', 'da'], emoji: '🍋', level: 1 },
    { word: 'telefone', syllables: ['te', 'le', 'fo', 'ne'], emoji: '📞', level: 1 },
    { word: 'sabonete', syllables: ['sa', 'bo', 'ne', 'te'], emoji: '🧼', level: 1 },
    { word: 'maleta', syllables: ['ma', 'le', 'ta'], emoji: '💼', level: 1 },
    { word: 'cometa', syllables: ['co', 'me', 'ta'], emoji: '☄️', level: 1 },
    { word: 'luneta', syllables: ['lu', 'ne', 'ta'], emoji: '🔭', level: 1 },
    { word: 'cabana', syllables: ['ca', 'ba', 'na'], emoji: '🛖', level: 1 },
    { word: 'comida', syllables: ['co', 'mi', 'da'], emoji: '🍽️', level: 1 },
    { word: 'bebida', syllables: ['be', 'bi', 'da'], emoji: '🥤', level: 1 },
    { word: 'tapete', syllables: ['ta', 'pe', 'te'], emoji: '🏠', level: 1 },
    { word: 'caneca', syllables: ['ca', 'ne', 'ca'], emoji: '☕', level: 1 },
    { word: 'copo', syllables: ['co', 'po'], emoji: '🥛', level: 1 },
    { word: 'luva', syllables: ['lu', 'va'], emoji: '🧤', level: 1 },
    { word: 'faca', syllables: ['fa', 'ca'], emoji: '🔪', level: 1 },
    { word: 'fita', syllables: ['fi', 'ta'], emoji: '🎀', level: 1 },
    { word: 'foto', syllables: ['fo', 'to'], emoji: '📷', level: 1 },
    { word: 'gota', syllables: ['go', 'ta'], emoji: '💧', level: 1 },
    { word: 'lupa', syllables: ['lu', 'pa'], emoji: '🔍', level: 1 },
    { word: 'mola', syllables: ['mo', 'la'], emoji: '🌀', level: 1 },
    { word: 'muro', syllables: ['mu', 'ro'], emoji: '🧱', level: 1 },
    { word: 'nave', syllables: ['na', 've'], emoji: '🛸', level: 1 },
    { word: 'neve', syllables: ['ne', 've'], emoji: '❄️', level: 1 },
    { word: 'nota', syllables: ['no', 'ta'], emoji: '🎵', level: 1 },
    { word: 'pano', syllables: ['pa', 'no'], emoji: '🧻', level: 1 },
    { word: 'pata', syllables: ['pa', 'ta'], emoji: '🐾', level: 1 },
    { word: 'pera', syllables: ['pe', 'ra'], emoji: '🍐', level: 1 },
    { word: 'pino', syllables: ['pi', 'no'], emoji: '🎳', level: 1 },
    { word: 'pote', syllables: ['po', 'te'], emoji: '🫙', level: 1 },
    { word: 'rede', syllables: ['re', 'de'], emoji: '🥅', level: 1 },
    { word: 'remo', syllables: ['re', 'mo'], emoji: '🚣', level: 1 },
    { word: 'tatu', syllables: ['ta', 'tu'], emoji: '🦔', level: 1 },
    { word: 'tela', syllables: ['te', 'la'], emoji: '🖼️', level: 1 },
    { word: 'tubo', syllables: ['tu', 'bo'], emoji: '🧪', level: 1 },
    { word: 'careta', syllables: ['ca', 're', 'ta'], emoji: '😜', level: 1 },
    { word: 'gaveta', syllables: ['ga', 've', 'ta'], emoji: '🗄️', level: 1 },
    { word: 'muleta', syllables: ['mu', 'le', 'ta'], emoji: '🩼', level: 1 },
    { word: 'paleta', syllables: ['pa', 'le', 'ta'], emoji: '🎨', level: 1 },
    { word: 'roleta', syllables: ['ro', 'le', 'ta'], emoji: '🎡', level: 1 },
    { word: 'fivela', syllables: ['fi', 've', 'la'], emoji: '🧷', level: 1 },
    { word: 'canela', syllables: ['ca', 'ne', 'la'], emoji: '🪵', level: 1 },
    { word: 'peruca', syllables: ['pe', 'ru', 'ca'], emoji: '💇', level: 1 },
    { word: 'farofa', syllables: ['fa', 'ro', 'fa'], emoji: '🥣', level: 1 },
    { word: 'capivara', syllables: ['ca', 'pi', 'va', 'ra'], emoji: '🦫', level: 1 },
    { word: 'bule', syllables: ['bu', 'le'], emoji: '🫖', level: 1 },
    { word: 'cabo', syllables: ['ca', 'bo'], emoji: '🔌', level: 1 },
    { word: 'capa', syllables: ['ca', 'pa'], emoji: '🦸', level: 1 },
    { word: 'coco', syllables: ['co', 'co'], emoji: '🥥', level: 1 },
    { word: 'cubo', syllables: ['cu', 'bo'], emoji: '🧊', level: 1 },
    { word: 'figo', syllables: ['fi', 'go'], emoji: '🫐', level: 1 },
    { word: 'galo', syllables: ['ga', 'lo'], emoji: '🐓', level: 1 },
    { word: 'goma', syllables: ['go', 'ma'], emoji: '🍬', level: 1 },
    { word: 'lago', syllables: ['la', 'go'], emoji: '🏞️', level: 1 },
    { word: 'lima', syllables: ['li', 'ma'], emoji: '🍋', level: 1 },
    { word: 'mago', syllables: ['ma', 'go'], emoji: '🧙', level: 1 },
    { word: 'mato', syllables: ['ma', 'to'], emoji: '🌿', level: 1 },
    { word: 'mula', syllables: ['mu', 'la'], emoji: '🐴', level: 1 },
    { word: 'nata', syllables: ['na', 'ta'], emoji: '🥛', level: 1 },
    { word: 'nuca', syllables: ['nu', 'ca'], emoji: '👤', level: 1 },
    { word: 'paca', syllables: ['pa', 'ca'], emoji: '🐾', level: 1 },
    { word: 'pulo', syllables: ['pu', 'lo'], emoji: '🦘', level: 1 },
    { word: 'rabo', syllables: ['ra', 'bo'], emoji: '🐕', level: 1 },
    { word: 'ramo', syllables: ['ra', 'mo'], emoji: '🌿', level: 1 },
    { word: 'sino', syllables: ['si', 'no'], emoji: '🔔', level: 1 },
    { word: 'taco', syllables: ['ta', 'co'], emoji: '🏏', level: 1 },
    { word: 'toca', syllables: ['to', 'ca'], emoji: '🕳️', level: 1 },
    { word: 'valeta', syllables: ['va', 'le', 'ta'], emoji: '🛣️', level: 1 },
    { word: 'macaca', syllables: ['ma', 'ca', 'ca'], emoji: '🐒', level: 1 },
    { word: 'garota', syllables: ['ga', 'ro', 'ta'], emoji: '👧', level: 1 },
    { word: 'garoto', syllables: ['ga', 'ro', 'to'], emoji: '👦', level: 1 },
    { word: 'pirulito', syllables: ['pi', 'ru', 'li', 'to'], emoji: '🍭', level: 1 },
    { word: 'caramelo', syllables: ['ca', 'ra', 'me', 'lo'], emoji: '🍮', level: 1 },
    { word: 'maratona', syllables: ['ma', 'ra', 'to', 'na'], emoji: '🏃', level: 1 },
    { word: 'camarote', syllables: ['ca', 'ma', 'ro', 'te'], emoji: '🎭', level: 1 },

    // =========================================================================
    // NÍVEL 2: SÍLABAS COMPLEXAS (120 palavras)
    // =========================================================================
    { word: 'borboleta', syllables: ['bor', 'bo', 'le', 'ta'], emoji: '🦋', level: 2 },
    { word: 'caracol', syllables: ['ca', 'ra', 'col'], emoji: '🐌', level: 2 },
    { word: 'formiga', syllables: ['for', 'mi', 'ga'], emoji: '🐜', level: 2 },
    { word: 'jacaré', syllables: ['ja', 'ca', 'ré'], emoji: '🐊', level: 2 },
    { word: 'robô', syllables: ['ro', 'bô'], emoji: '🤖', level: 2 },
    { word: 'cachorro', syllables: ['ca', 'chor', 'ro'], emoji: '🐶', level: 2 },
    { word: 'bicicleta', syllables: ['bi', 'ci', 'cle', 'ta'], emoji: '🚲', level: 2 },
    { word: 'sorvete', syllables: ['sor', 've', 'te'], emoji: '🍦', level: 2 },
    { word: 'foguete', syllables: ['fo', 'gue', 'te'], emoji: '🚀', level: 2 },
    { word: 'morango', syllables: ['mo', 'ran', 'go'], emoji: '🍓', level: 2 },
    { word: 'urso', syllables: ['ur', 'so'], emoji: '🐻', level: 2 },
    { word: 'cobra', syllables: ['co', 'bra'], emoji: '🐍', level: 2 },
    { word: 'tartaruga', syllables: ['tar', 'ta', 'ru', 'ga'], emoji: '🐢', level: 2 },
    { word: 'abelha', syllables: ['a', 'be', 'lha'], emoji: '🐝', level: 2 },
    { word: 'árvore', syllables: ['ár', 'vo', 're'], emoji: '🌳', level: 2 },
    { word: 'estrela', syllables: ['es', 'tre', 'la'], emoji: '⭐', level: 2 },
    { word: 'nuvem', syllables: ['nu', 'vem'], emoji: '☁️', level: 2 },
    { word: 'carro', syllables: ['car', 'ro'], emoji: '🚗', level: 2 },
    { word: 'barco', syllables: ['bar', 'co'], emoji: '⛵', level: 2 },
    { word: 'livro', syllables: ['li', 'vro'], emoji: '📖', level: 2 },
    { word: 'lápis', syllables: ['lá', 'pis'], emoji: '✏️', level: 2 },
    { word: 'escola', syllables: ['es', 'co', 'la'], emoji: '🏫', level: 2 },
    { word: 'trem', syllables: ['trem'], emoji: '🚂', level: 2 },
    { word: 'flor', syllables: ['flor'], emoji: '🌻', level: 2 },
    { word: 'queijo', syllables: ['quei', 'jo'], emoji: '🧀', level: 2 },
    { word: 'coelho', syllables: ['co', 'e', 'lho'], emoji: '🐰', level: 2 },
    { word: 'galinha', syllables: ['ga', 'li', 'nha'], emoji: '🐔', level: 2 },
    { word: 'milho', syllables: ['mi', 'lho'], emoji: '🌽', level: 2 },
    { word: 'pinguim', syllables: ['pin', 'guim'], emoji: '🐧', level: 2 },
    { word: 'porco', syllables: ['por', 'co'], emoji: '🐷', level: 2 },
    { word: 'elefante', syllables: ['e', 'le', 'fan', 'te'], emoji: '🐘', level: 2 },
    { word: 'dinossauro', syllables: ['di', 'nos', 'sau', 'ro'], emoji: '🦖', level: 2 },
    { word: 'castelo', syllables: ['cas', 'te', 'lo'], emoji: '🏰', level: 2 },
    { word: 'escada', syllables: ['es', 'ca', 'da'], emoji: '🪜', level: 2 },
    { word: 'espelho', syllables: ['es', 'pe', 'lho'], emoji: '🪞', level: 2 },
    { word: 'igreja', syllables: ['i', 'gre', 'ja'], emoji: '⛪', level: 2 },
    { word: 'ilha', syllables: ['i', 'lha'], emoji: '🏝️', level: 2 },
    { word: 'dente', syllables: ['den', 'te'], emoji: '🦷', level: 2 },
    { word: 'aranha', syllables: ['a', 'ra', 'nha'], emoji: '🕷️', level: 2 },
    { word: 'ônibus', syllables: ['ô', 'ni', 'bus'], emoji: '🚌', level: 2 },
    { word: 'óculos', syllables: ['ó', 'cu', 'los'], emoji: '👓', level: 2 },
    { word: 'avião', syllables: ['a', 'vi', 'ão'], emoji: '✈️', level: 2 },
    { word: 'leão', syllables: ['le', 'ão'], emoji: '🦁', level: 2 },
    { word: 'violão', syllables: ['vi', 'o', 'lão'], emoji: '🎸', level: 2 },
    { word: 'coração', syllables: ['co', 'ra', 'ção'], emoji: '❤️', level: 2 },
    { word: 'maçã', syllables: ['ma', 'çã'], emoji: '🍎', level: 2 },
    { word: 'bebê', syllables: ['be', 'bê'], emoji: '👶', level: 2 },
    { word: 'água', syllables: ['á', 'gua'], emoji: '💧', level: 2 },
    { word: 'anel', syllables: ['a', 'nel'], emoji: '💍', level: 2 },
    { word: 'planeta', syllables: ['pla', 'ne', 'ta'], emoji: '🪐', level: 2 },
    { word: 'prato', syllables: ['pra', 'to'], emoji: '🍽️', level: 2 },
    { word: 'tigre', syllables: ['ti', 'gre'], emoji: '🐯', level: 2 },
    { word: 'dragão', syllables: ['dra', 'gão'], emoji: '🐉', level: 2 },
    { word: 'flauta', syllables: ['flau', 'ta'], emoji: '🪈', level: 2 },
    { word: 'ponte', syllables: ['pon', 'te'], emoji: '🌉', level: 2 },
    { word: 'martelo', syllables: ['mar', 'te', 'lo'], emoji: '🔨', level: 2 },
    { word: 'caderno', syllables: ['ca', 'der', 'no'], emoji: '📓', level: 2 },
    { word: 'trator', syllables: ['tra', 'tor'], emoji: '🚜', level: 2 },
    { word: 'palhaço', syllables: ['pa', 'lha', 'ço'], emoji: '🤡', level: 2 },
    { word: 'golfinho', syllables: ['gol', 'fi', 'nho'], emoji: '🐬', level: 2 },
    { word: 'balde', syllables: ['bal', 'de'], emoji: '🪣', level: 2 },
    { word: 'banco', syllables: ['ban', 'co'], emoji: '🏦', level: 2 },
    { word: 'bolsa', syllables: ['bol', 'sa'], emoji: '👜', level: 2 },
    { word: 'bomba', syllables: ['bom', 'ba'], emoji: '💣', level: 2 },
    { word: 'carta', syllables: ['car', 'ta'], emoji: '✉️', level: 2 },
    { word: 'cesta', syllables: ['ces', 'ta'], emoji: '🧺', level: 2 },
    { word: 'cinto', syllables: ['cin', 'to'], emoji: '👖', level: 2 },
    { word: 'circo', syllables: ['cir', 'co'], emoji: '🎪', level: 2 },
    { word: 'corda', syllables: ['cor', 'da'], emoji: '🪢', level: 2 },
    { word: 'cravo', syllables: ['cra', 'vo'], emoji: '🌸', level: 2 },
    { word: 'disco', syllables: ['dis', 'co'], emoji: '💿', level: 2 },
    { word: 'folha', syllables: ['fo', 'lha'], emoji: '🍃', level: 2 },
    { word: 'forno', syllables: ['for', 'no'], emoji: '🔥', level: 2 },
    { word: 'garfo', syllables: ['gar', 'fo'], emoji: '🍴', level: 2 },
    { word: 'globo', syllables: ['glo', 'bo'], emoji: '🌍', level: 2 },
    { word: 'grama', syllables: ['gra', 'ma'], emoji: '🌱', level: 2 },
    { word: 'grilo', syllables: ['gri', 'lo'], emoji: '🦗', level: 2 },
    { word: 'lente', syllables: ['len', 'te'], emoji: '🔎', level: 2 },
    { word: 'manga', syllables: ['man', 'ga'], emoji: '🥭', level: 2 },
    { word: 'mundo', syllables: ['mun', 'do'], emoji: '🌎', level: 2 },
    { word: 'ninho', syllables: ['ni', 'nho'], emoji: '🪹', level: 2 },
    { word: 'olho', syllables: ['o', 'lho'], emoji: '👁️', level: 2 },
    { word: 'palma', syllables: ['pal', 'ma'], emoji: '👏', level: 2 },
    { word: 'pedra', syllables: ['pe', 'dra'], emoji: '🪨', level: 2 },
    { word: 'pente', syllables: ['pen', 'te'], emoji: '🪮', level: 2 },
    { word: 'porta', syllables: ['por', 'ta'], emoji: '🚪', level: 2 },
    { word: 'prego', syllables: ['pre', 'go'], emoji: '🔩', level: 2 },
    { word: 'polvo', syllables: ['pol', 'vo'], emoji: '🐙', level: 2 },
    { word: 'tampa', syllables: ['tam', 'pa'], emoji: '🥫', level: 2 },
    { word: 'vento', syllables: ['ven', 'to'], emoji: '💨', level: 2 },
    { word: 'alface', syllables: ['al', 'fa', 'ce'], emoji: '🥬', level: 2 },
    { word: 'almofada', syllables: ['al', 'mo', 'fa', 'da'], emoji: '🛋️', level: 2 },
    { word: 'âncora', syllables: ['ân', 'co', 'ra'], emoji: '⚓', level: 2 },
    { word: 'apito', syllables: ['a', 'pi', 'to'], emoji: '🪈', level: 2 },
    { word: 'arco', syllables: ['ar', 'co'], emoji: '🏹', level: 2 },
    { word: 'bandeira', syllables: ['ban', 'dei', 'ra'], emoji: '🚩', level: 2 },
    { word: 'barba', syllables: ['bar', 'ba'], emoji: '🧔', level: 2 },
    { word: 'berço', syllables: ['ber', 'ço'], emoji: '👶', level: 2 },
    { word: 'bloco', syllables: ['blo', 'co'], emoji: '🧱', level: 2 },
    { word: 'braço', syllables: ['bra', 'ço'], emoji: '💪', level: 2 },
    { word: 'brinco', syllables: ['brin', 'co'], emoji: '💎', level: 2 },
    { word: 'broto', syllables: ['bro', 'to'], emoji: '🌱', level: 2 },
    { word: 'calça', syllables: ['cal', 'ça'], emoji: '👖', level: 2 },
    { word: 'campo', syllables: ['cam', 'po'], emoji: '🌾', level: 2 },
    { word: 'carne', syllables: ['car', 'ne'], emoji: '🥩', level: 2 },
    { word: 'clube', syllables: ['clu', 'be'], emoji: '🏟️', level: 2 },
    { word: 'cofre', syllables: ['co', 'fre'], emoji: '🔐', level: 2 },
    { word: 'colher', syllables: ['co', 'lher'], emoji: '🥄', level: 2 },
    { word: 'concha', syllables: ['con', 'cha'], emoji: '🐚', level: 2 },
    { word: 'corvo', syllables: ['cor', 'vo'], emoji: '🐦‍⬛', level: 2 },
    { word: 'creme', syllables: ['cre', 'me'], emoji: '🧴', level: 2 },
    { word: 'escova', syllables: ['es', 'co', 'va'], emoji: '🪥', level: 2 },
    { word: 'escudo', syllables: ['es', 'cu', 'do'], emoji: '🛡️', level: 2 },
    { word: 'espada', syllables: ['es', 'pa', 'da'], emoji: '⚔️', level: 2 },
    { word: 'festa', syllables: ['fes', 'ta'], emoji: '🎉', level: 2 },
    { word: 'floresta', syllables: ['flo', 'res', 'ta'], emoji: '🌲', level: 2 },
    { word: 'fralda', syllables: ['fral', 'da'], emoji: '🧷', level: 2 },
    { word: 'fruta', syllables: ['fru', 'ta'], emoji: '🍇', level: 2 },
    { word: 'lanterna', syllables: ['lan', 'ter', 'na'], emoji: '🔦', level: 2 },
    { word: 'tronco', syllables: ['tron', 'co'], emoji: '🪵', level: 2 },

    // =========================================================================
    // NÍVEL 3: IRREGULARIDADES ORTOGRÁFICAS (120 palavras)
    // =========================================================================
    { word: 'hipopótamo', syllables: ['hi', 'po', 'pó', 'ta', 'mo'], emoji: '🦛', level: 3 },
    { word: 'helicóptero', syllables: ['he', 'li', 'cóp', 'te', 'ro'], emoji: '🚁', level: 3 },
    { word: 'hambúrguer', syllables: ['ham', 'búr', 'guer'], emoji: '🍔', level: 3 },
    { word: 'hospital', syllables: ['hos', 'pi', 'tal'], emoji: '🏥', level: 3 },
    { word: 'hotel', syllables: ['ho', 'tel'], emoji: '🏨', level: 3 },
    { word: 'herói', syllables: ['he', 'rói'], emoji: '🦸', level: 3 },
    { word: 'casa', syllables: ['ca', 'sa'], emoji: '🏠', level: 3 },
    { word: 'zebra', syllables: ['ze', 'bra'], emoji: '🦓', level: 3 },
    { word: 'tesoura', syllables: ['te', 'sou', 'ra'], emoji: '✂️', level: 3 },
    { word: 'raposa', syllables: ['ra', 'po', 'sa'], emoji: '🦊', level: 3 },
    { word: 'camisa', syllables: ['ca', 'mi', 'sa'], emoji: '👕', level: 3 },
    { word: 'rosa', syllables: ['ro', 'sa'], emoji: '🌹', level: 3 },
    { word: 'besouro', syllables: ['be', 'sou', 'ro'], emoji: '🪲', level: 3 },
    { word: 'princesa', syllables: ['prin', 'ce', 'sa'], emoji: '👸', level: 3 },
    { word: 'presente', syllables: ['pre', 'sen', 'te'], emoji: '🎁', level: 3 },
    { word: 'televisão', syllables: ['te', 'le', 'vi', 'são'], emoji: '📺', level: 3 },
    { word: 'abacaxi', syllables: ['a', 'ba', 'ca', 'xi'], emoji: '🍍', level: 3 },
    { word: 'peixe', syllables: ['pei', 'xe'], emoji: '🐟', level: 3 },
    { word: 'mochila', syllables: ['mo', 'chi', 'la'], emoji: '🎒', level: 3 },
    { word: 'chuva', syllables: ['chu', 'va'], emoji: '🌧️', level: 3 },
    { word: 'chave', syllables: ['cha', 've'], emoji: '🔑', level: 3 },
    { word: 'xícara', syllables: ['xí', 'ca', 'ra'], emoji: '☕', level: 3 },
    { word: 'bruxa', syllables: ['bru', 'xa'], emoji: '🧙', level: 3 },
    { word: 'caixa', syllables: ['cai', 'xa'], emoji: '📦', level: 3 },
    { word: 'girafa', syllables: ['gi', 'ra', 'fa'], emoji: '🦒', level: 3 },
    { word: 'relógio', syllables: ['re', 'ló', 'gio'], emoji: '⏰', level: 3 },
    { word: 'gelo', syllables: ['ge', 'lo'], emoji: '🧊', level: 3 },
    { word: 'janela', syllables: ['ja', 'ne', 'la'], emoji: '🪟', level: 3 },
    { word: 'laranja', syllables: ['la', 'ran', 'ja'], emoji: '🍊', level: 3 },
    { word: 'joaninha', syllables: ['jo', 'a', 'ni', 'nha'], emoji: '🐞', level: 3 },
    { word: 'hiena', syllables: ['hi', 'e', 'na'], emoji: '🐾', level: 3 },
    { word: 'harpa', syllables: ['har', 'pa'], emoji: '🎵', level: 3 },
    { word: 'hélice', syllables: ['hé', 'li', 'ce'], emoji: '🌀', level: 3 },
    { word: 'horta', syllables: ['hor', 'ta'], emoji: '🥬', level: 3 },
    { word: 'homem', syllables: ['ho', 'mem'], emoji: '👨', level: 3 },
    { word: 'hidrante', syllables: ['hi', 'dran', 'te'], emoji: '🚒', level: 3 },
    { word: 'mesa', syllables: ['me', 'sa'], emoji: '🪑', level: 3 },
    { word: 'vaso', syllables: ['va', 'so'], emoji: '🏺', level: 3 },
    { word: 'casaco', syllables: ['ca', 'sa', 'co'], emoji: '🧥', level: 3 },
    { word: 'blusa', syllables: ['blu', 'sa'], emoji: '👚', level: 3 },
    { word: 'música', syllables: ['mú', 'si', 'ca'], emoji: '🎶', level: 3 },
    { word: 'cozinha', syllables: ['co', 'zi', 'nha'], emoji: '🍳', level: 3 },
    { word: 'buzina', syllables: ['bu', 'zi', 'na'], emoji: '📯', level: 3 },
    { word: 'azeitona', syllables: ['a', 'zei', 'to', 'na'], emoji: '🫒', level: 3 },
    { word: 'zoológico', syllables: ['zo', 'o', 'ló', 'gi', 'co'], emoji: '🦁', level: 3 },
    { word: 'xadrez', syllables: ['xa', 'drez'], emoji: '♟️', level: 3 },
    { word: 'xilofone', syllables: ['xi', 'lo', 'fo', 'ne'], emoji: '🎼', level: 3 },
    { word: 'lixo', syllables: ['li', 'xo'], emoji: '🗑️', level: 3 },
    { word: 'lagartixa', syllables: ['la', 'gar', 'ti', 'xa'], emoji: '🦎', level: 3 },
    { word: 'chapéu', syllables: ['cha', 'péu'], emoji: '🎩', level: 3 },
    { word: 'chocolate', syllables: ['cho', 'co', 'la', 'te'], emoji: '🍫', level: 3 },
    { word: 'chinelo', syllables: ['chi', 'ne', 'lo'], emoji: '🩴', level: 3 },
    { word: 'chupeta', syllables: ['chu', 'pe', 'ta'], emoji: '🍼', level: 3 },
    { word: 'chuveiro', syllables: ['chu', 'vei', 'ro'], emoji: '🚿', level: 3 },
    { word: 'geladeira', syllables: ['ge', 'la', 'dei', 'ra'], emoji: '🧊', level: 3 },
    { word: 'girassol', syllables: ['gi', 'ras', 'sol'], emoji: '🌻', level: 3 },
    { word: 'gema', syllables: ['ge', 'ma'], emoji: '🍳', level: 3 },
    { word: 'jabuti', syllables: ['ja', 'bu', 'ti'], emoji: '🐢', level: 3 },
    { word: 'jipe', syllables: ['ji', 'pe'], emoji: '🚙', level: 3 },
    { word: 'coruja', syllables: ['co', 'ru', 'ja'], emoji: '🦉', level: 3 },
    { word: 'hora', syllables: ['ho', 'ra'], emoji: '🕒', level: 3 },
    { word: 'hino', syllables: ['hi', 'no'], emoji: '🎶', level: 3 },
    { word: 'haste', syllables: ['has', 'te'], emoji: '🚩', level: 3 },
    { word: 'halter', syllables: ['hal', 'ter'], emoji: '🏋️', level: 3 },
    { word: 'horizonte', syllables: ['ho', 'ri', 'zon', 'te'], emoji: '🌅', level: 3 },
    { word: 'higiene', syllables: ['hi', 'gi', 'e', 'ne'], emoji: '🧼', level: 3 },
    { word: 'asa', syllables: ['a', 'sa'], emoji: '🪽', level: 3 },
    { word: 'lousa', syllables: ['lou', 'sa'], emoji: '🏫', level: 3 },
    { word: 'fuso', syllables: ['fu', 'so'], emoji: '🧵', level: 3 },
    { word: 'piso', syllables: ['pi', 'so'], emoji: '🏠', level: 3 },
    { word: 'risada', syllables: ['ri', 'sa', 'da'], emoji: '😂', level: 3 },
    { word: 'zangão', syllables: ['zan', 'gão'], emoji: '🐝', level: 3 },
    { word: 'zíper', syllables: ['zí', 'per'], emoji: '🤐', level: 3 },
    { word: 'zero', syllables: ['ze', 'ro'], emoji: '0️⃣', level: 3 },
    { word: 'anzol', syllables: ['an', 'zol'], emoji: '🪝', level: 3 },
    { word: 'xale', syllables: ['xa', 'le'], emoji: '🧣', level: 3 },
    { word: 'xarope', syllables: ['xa', 'ro', 'pe'], emoji: '🧴', level: 3 },
    { word: 'enxada', syllables: ['en', 'xa', 'da'], emoji: '⛏️', level: 3 },
    { word: 'ameixa', syllables: ['a', 'mei', 'xa'], emoji: '🟣', level: 3 },
    { word: 'faixa', syllables: ['fai', 'xa'], emoji: '🎗️', level: 3 },
    { word: 'chama', syllables: ['cha', 'ma'], emoji: '🔥', level: 3 },
    { word: 'chifre', syllables: ['chi', 'fre'], emoji: '🦌', level: 3 },
    { word: 'churrasco', syllables: ['chur', 'ras', 'co'], emoji: '🍖', level: 3 },
    { word: 'bolacha', syllables: ['bo', 'la', 'cha'], emoji: '🍪', level: 3 },
    { word: 'salsicha', syllables: ['sal', 'si', 'cha'], emoji: '🌭', level: 3 },
    { word: 'geleia', syllables: ['ge', 'lei', 'a'], emoji: '🍓', level: 3 },
    { word: 'gigante', syllables: ['gi', 'gan', 'te'], emoji: '🗿', level: 3 },
    { word: 'tigela', syllables: ['ti', 'ge', 'la'], emoji: '🥣', level: 3 },
    { word: 'pijama', syllables: ['pi', 'ja', 'ma'], emoji: '🛌', level: 3 },
    { word: 'tijolo', syllables: ['ti', 'jo', 'lo'], emoji: '🧱', level: 3 },
    { word: 'hábito', syllables: ['há', 'bi', 'to'], emoji: '📅', level: 3 },
    { word: 'herança', syllables: ['he', 'ran', 'ça'], emoji: '💎', level: 3 },
    { word: 'hóquei', syllables: ['hó', 'quei'], emoji: '🏒', level: 3 },
    { word: 'hóspede', syllables: ['hós', 'pe', 'de'], emoji: '🛎️', level: 3 },
    { word: 'humano', syllables: ['hu', 'ma', 'no'], emoji: '🧑', level: 3 },
    { word: 'humor', syllables: ['hu', 'mor'], emoji: '😄', level: 3 },
    { word: 'brasa', syllables: ['bra', 'sa'], emoji: '🔥', level: 3 },
    { word: 'crise', syllables: ['cri', 'se'], emoji: '📉', level: 3 },
    { word: 'frase', syllables: ['fra', 'se'], emoji: '💬', level: 3 },
    { word: 'gasolina', syllables: ['ga', 'so', 'li', 'na'], emoji: '⛽', level: 3 },
    { word: 'parafuso', syllables: ['pa', 'ra', 'fu', 'so'], emoji: '🔩', level: 3 },
    { word: 'azulejo', syllables: ['a', 'zu', 'le', 'jo'], emoji: '🟦', level: 3 },
    { word: 'bezerro', syllables: ['be', 'zer', 'ro'], emoji: '🐄', level: 3 },
    { word: 'doze', syllables: ['do', 'ze'], emoji: '🕛', level: 3 },
    { word: 'nariz', syllables: ['na', 'riz'], emoji: '👃', level: 3 },
    { word: 'xerife', syllables: ['xe', 'ri', 'fe'], emoji: '🤠', level: 3 },
    { word: 'xampu', syllables: ['xam', 'pu'], emoji: '🧴', level: 3 },
    { word: 'enxame', syllables: ['en', 'xa', 'me'], emoji: '🐝', level: 3 },
    { word: 'roxo', syllables: ['ro', 'xo'], emoji: '🟣', level: 3 },
    { word: 'mexerica', syllables: ['me', 'xe', 'ri', 'ca'], emoji: '🍊', level: 3 },
    { word: 'chaleira', syllables: ['cha', 'lei', 'ra'], emoji: '🫖', level: 3 },
    { word: 'chaminé', syllables: ['cha', 'mi', 'né'], emoji: '🏠', level: 3 },
    { word: 'chicote', syllables: ['chi', 'co', 'te'], emoji: '〰️', level: 3 },
    { word: 'chocalho', syllables: ['cho', 'ca', 'lho'], emoji: '🪇', level: 3 },
    { word: 'cachoeira', syllables: ['ca', 'cho', 'ei', 'ra'], emoji: '🏞️', level: 3 },
    { word: 'gengibre', syllables: ['gen', 'gi', 'bre'], emoji: '🫚', level: 3 },
    { word: 'gesso', syllables: ['ges', 'so'], emoji: '🩹', level: 3 },
    { word: 'jaqueta', syllables: ['ja', 'que', 'ta'], emoji: '🧥', level: 3 },
    { word: 'jardim', syllables: ['jar', 'dim'], emoji: '🌷', level: 3 },
    { word: 'juiz', syllables: ['ju', 'iz'], emoji: '⚖️', level: 3 },

    // Para expandir o acervo, adicione novos objetos abaixo seguindo o modelo:
    // { word: 'nova', syllables: ['no', 'va'], emoji: '✨', level: 1 },
];

const DISTRATORES_POR_NIVEL = {
    1: [
        'ba', 'be', 'bi', 'bo', 'bu',
        'ca', 'co', 'cu',
        'da', 'de', 'di', 'do', 'du',
        'fa', 'fe', 'fi', 'fo', 'fu',
        'ga', 'go', 'gu',
        'la', 'le', 'li', 'lo', 'lu',
        'ma', 'me', 'mi', 'mo', 'mu',
        'na', 'ne', 'ni', 'no', 'nu',
        'pa', 'pe', 'pi', 'po', 'pu',
        'ra', 'ro', 'ru',
        'sa', 'so', 'su',
        'ta', 'te', 'ti', 'to', 'tu',
        'va', 've', 'vi', 'vo', 'vu'
    ],
    2: [
        'bar', 'bor', 'car', 'cor', 'for', 'mar', 'por', 'sor', 'tar', 'tur',
        'bra', 'bre', 'bri', 'bro', 'cla', 'cle', 'cra', 'cro', 'fra', 'gra', 'pra', 'tra', 'tre', 'tro',
        'lha', 'lhe', 'lho', 'nha', 'nhe', 'nho', 'cha', 'che', 'cho', 'que', 'qui', 'gue', 'gui',
        'al', 'el', 'ol', 'ul', 'an', 'en', 'in', 'on', 'un', 'ar', 'er', 'ir', 'or', 'ur', 'as', 'es', 'is', 'os'
    ],
    3: [
        'ha', 'he', 'hi', 'ho', 'hu',
        'za', 'ze', 'zi', 'zo', 'zu',
        'sa', 'se', 'si', 'so', 'su',
        'xa', 'xe', 'xi', 'xo', 'xu',
        'cha', 'che', 'chi', 'cho', 'chu',
        'ge', 'gi', 'ja', 'je', 'ji', 'jo', 'ju',
        'ce', 'ci', 'ça', 'ço', 'çu', 'são', 'zão'
    ]
};

/**
 * Retorna a lista de palavras filtrada pelo nível solicitado.
 * Aceita 1, 2, 3 ou 'todos' (padrão).
 */
function obterPalavrasPorNivel(nivel = 'todos') {
    if (nivel === 'todos' || nivel === null || nivel === undefined) {
        return [...BANCO_PALAVRAS];
    }
    const nivelNum = parseInt(nivel, 10);
    const filtradas = BANCO_PALAVRAS.filter(item => item.level === nivelNum);
    return filtradas.length > 0 ? filtradas : [...BANCO_PALAVRAS];
}

/**
 * Retorna o vetor de sílabas distratoras compatível com o nível solicitado.
 * Para 'todos', retorna a união sem duplicatas dos três níveis.
 */
function obterDistratoresPorNivel(nivel = 'todos') {
    if (nivel === 'todos' || nivel === null || nivel === undefined) {
        return Array.from(new Set([
            ...DISTRATORES_POR_NIVEL[1],
            ...DISTRATORES_POR_NIVEL[2],
            ...DISTRATORES_POR_NIVEL[3]
        ]));
    }
    const nivelNum = parseInt(nivel, 10);
    return [...(DISTRATORES_POR_NIVEL[nivelNum] || DISTRATORES_POR_NIVEL[1])];
}

/**
 * Retorna o banco no formato de dicionário indexado por palavra em minúsculas,
 * compatível com buscas diretas por termo.
 */
function obterDicionarioPalavras(nivel = 'todos') {
    const lista = obterPalavrasPorNivel(nivel);
    return lista.reduce((acc, item) => {
        acc[item.word.toLowerCase()] = {
            syllables: [...item.syllables],
            emoji: item.emoji,
            level: item.level
        };
        return acc;
    }, {});
}

/**
 * Valida e adiciona novas palavras ao banco em memória, evitando duplicatas
 * e inconsistências entre a palavra completa e sua separação silábica.
 */
function adicionarPalavrasAoBanco(novasPalavras) {
    if (!Array.isArray(novasPalavras)) return 0;
    const existentes = new Set(BANCO_PALAVRAS.map(p => p.word.toLowerCase()));
    let adicionadas = 0;

    novasPalavras.forEach(item => {
        if (
            item &&
            typeof item.word === 'string' &&
            Array.isArray(item.syllables) &&
            item.syllables.length > 0 &&
            typeof item.emoji === 'string' &&
            [1, 2, 3].includes(Number(item.level))
        ) {
            const palavraLimpa = item.word.trim().toLowerCase();
            const silabasLimpas = item.syllables.map(s => String(s).trim().toLowerCase());
            if (!existentes.has(palavraLimpa) && silabasLimpas.join('') === palavraLimpa) {
                BANCO_PALAVRAS.push({
                    word: palavraLimpa,
                    syllables: silabasLimpas,
                    emoji: item.emoji,
                    level: Number(item.level)
                });
                existentes.add(palavraLimpa);
                adicionadas++;
            }
        }
    });

    return adicionadas;
}
