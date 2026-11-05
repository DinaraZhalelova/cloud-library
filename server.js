
const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send(`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Электронная библиотека</title>

<style>
* {
    box-sizing: border-box;
}

body {
    margin: 0;
    font-family: Arial, sans-serif;
    background: #f4f5f9;
    color: #252b42;
}

header {
    background: #26345c;
    color: white;
    padding: 28px 8%;
}

header h1 {
    margin: 0;
    font-size: 30px;
}

header p {
    color: #d5dbea;
    margin-bottom: 0;
}

main {
    max-width: 1200px;
    margin: 35px auto;
    padding: 0 20px;
}

.welcome {
    background: white;
    padding: 25px;
    border-radius: 14px;
    margin-bottom: 25px;
}

.welcome h2 {
    margin-top: 0;
}

.controls {
    display: flex;
    gap: 12px;
    margin-bottom: 25px;
    flex-wrap: wrap;
}

input, select {
    padding: 14px;
    border: 1px solid #d9dce5;
    border-radius: 9px;
    font-size: 15px;
    background: white;
}

input {
    flex: 1;
    min-width: 220px;
}

select {
    min-width: 190px;
}

.catalog-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
}

.books {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 20px;
    margin-top: 20px;
}

.book {
    background: white;
    padding: 22px;
    border-radius: 13px;
    box-shadow: 0 3px 12px rgba(0,0,0,0.05);
    transition: 0.2s;
}

.book:hover {
    transform: translateY(-4px);
    box-shadow: 0 7px 20px rgba(0,0,0,0.1);
}

.book-icon {
    background: #edf0fa;
    height: 105px;
    border-radius: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 48px;
    margin-bottom: 17px;
}

.book h3 {
    color: #26345c;
    min-height: 44px;
}

.author {
    color: #747b8d;
    font-size: 14px;
}

.genre {
    color: #5969a1;
    font-size: 13px;
}

button {
    background: #5268a5;
    color: white;
    border: none;
    border-radius: 8px;
    padding: 11px 16px;
    cursor: pointer;
    margin-top: 10px;
}

button:hover {
    background: #354b87;
}

footer {
    text-align: center;
    padding: 25px;
    color: #777;
}

#message {
    text-align: center;
    padding: 30px;
}

dialog {
    border: none;
    border-radius: 14px;
    max-width: 400px;
    width: 90%;
    padding: 25px;
    box-shadow: 0 5px 30px #0003;
}

dialog::backdrop {
    background: #0008;
}

@media(max-width: 600px) {
    header h1 {
        font-size: 23px;
    }
}
</style>
</head>

<body>

<header>
    <h1>📚 Электронная библиотека</h1>
    <p>Мир знаний и интересных книг</p>
</header>

<main>

    <section class="welcome">
        <h2>Добро пожаловать!</h2>
        <p>Откройте для себя мир литературы.
        Выбирайте книги, знакомьтесь с авторами
        и находите интересные произведения.</p>
    </section>

    <div class="controls">
        <input
            type="text"
            id="search"
            placeholder="🔍 Поиск по названию или автору..."
        >

        <select id="genre">
            <option value="">Все жанры</option>
        </select>
    </div>

    <div class="catalog-title">
        <h2>Каталог книг</h2>
        <span id="count"></span>
    </div>

    <div class="books" id="books">
        <p id="message">Загрузка книг...</p>
    </div>

</main>

<footer>
    Электронная библиотека © 2026
</footer>

<dialog id="details">
    <h2 id="detailTitle"></h2>
    <p id="detailAuthor"></p>
    <p id="detailYear"></p>
    <p id="detailGenre"></p>
    <button onclick="document.getElementById('details').close()">
        Закрыть
    </button>
</dialog>

<script>
let allBooks = [];

const container = document.getElementById('books');
const search = document.getElementById('search');
const genre = document.getElementById('genre');

async function loadBooks() {
    try {
        const response = await fetch('/books');

        if (!response.ok) {
            throw new Error('Ошибка загрузки');
        }

        allBooks = await response.json();

        const genres = [...new Set(
            allBooks.map(book => book.genre)
        )];

        genres.forEach(item => {
            const option = document.createElement('option');
            option.value = item;
            option.textContent = item;
            genre.appendChild(option);
        });

        renderBooks();

    } catch (error) {
        container.textContent = 'Не удалось загрузить книги.';
    }
}

function renderBooks() {
    const query = search.value.toLowerCase().trim();
    const selectedGenre = genre.value;

    const filtered = allBooks.filter(book => {
        const matchesSearch =
            book.title.toLowerCase().includes(query) ||
            book.author.toLowerCase().includes(query);

        const matchesGenre =
            !selectedGenre || book.genre === selectedGenre;

        return matchesSearch && matchesGenre;
    });

    container.innerHTML = '';

    document.getElementById('count').textContent =
        'Найдено книг: ' + filtered.length;

    if (filtered.length === 0) {
        container.textContent = 'Книги не найдены.';
        return;
    }

    filtered.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book';

        const icon = document.createElement('div');
        icon.className = 'book-icon';
        icon.textContent = '📖';

        const title = document.createElement('h3');
        title.textContent = book.title;

        const author = document.createElement('p');
        author.className = 'author';
        author.textContent = book.author;

        const year = document.createElement('p');
        year.textContent = 'Год: ' + book.year;

        const bookGenre = document.createElement('p');
        bookGenre.className = 'genre';
        bookGenre.textContent = book.genre;

        const button = document.createElement('button');
        button.textContent = 'Подробнее';
        button.onclick = () => showDetails(book);

        card.append(icon, title, author, year, bookGenre, button);
        container.appendChild(card);
    });
}

function showDetails(book) {
    document.getElementById('detailTitle').textContent = book.title;
    document.getElementById('detailAuthor').textContent =
        'Автор: ' + book.author;
    document.getElementById('detailYear').textContent =
        'Год издания: ' + book.year;
    document.getElementById('detailGenre').textContent =
        'Жанр: ' + book.genre;

    document.getElementById('details').showModal();
}

search.addEventListener('input', renderBooks);
genre.addEventListener('change', renderBooks);

loadBooks();
</script>

</body>
</html>`);
});

app.get('/info', (req, res) => {
    res.json({
        status: 'ok',
        project: 'Electronic Library',
        variant: process.env.STUDENT_VARIANT || 'not-set'
    });
});

app.get('/books', (req, res) => {
    res.json([
        {
            id: 1,
            title: 'Абай жолы',
            author: 'Мухтар Ауэзов',
            year: 1942,
            genre: 'Роман'
        },
        {
            id: 2,
            title: 'Көшпенділер',
            author: 'Ильяс Есенберлин',
            year: 1969,
            genre: 'Исторический роман'
        },
        {
            id: 3,
            title: 'Менің атым Қожа',
            author: 'Бердибек Сокпакбаев',
            year: 1957,
            genre: 'Повесть'
        },
        {
            id: 4,
            title: 'Қара сөздер',
            author: 'Абай Кунанбаев',
            year: 1890,
            genre: 'Философская проза'
        },
        {
            id: 5,
            title: 'Ақбілек',
            author: 'Жусипбек Аймауытов',
            year: 1927,
            genre: 'Роман'
        }
    ]);
});

app.listen(PORT, () => {
    console.log(\`Server started on port \${PORT}\`);
});
