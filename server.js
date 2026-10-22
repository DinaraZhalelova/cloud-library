const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('Electronic Library is running');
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
    console.log(`Server started on port ${PORT}`);
});
