const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

function toast(msg) {
const t = $('#toast');
if (!t) return;
t.textContent = msg;
t.classList.add('show');
clearTimeout(window.__toastTimer);
window.__toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

function getStore(k, fallback = []) {
try {
return JSON.parse(localStorage.getItem(k)) ?? fallback;
} catch {
return fallback;
}
}

function setStore(k, v) {
try {
localStorage.setItem(k, JSON.stringify(v));
} catch {
toast('تعذّر الحفظ على هذا الجهاز.');
}
}

const pad = n => String(n).padStart(2, '0');

const todayISO = () => {
const d = new Date();
return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
};

const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

function el(tag, cls, text) {
const e = document.createElement(tag);
if (cls) e.className = cls;
if (text !== undefined) e.textContent = text;
return e;
}

document.addEventListener('DOMContentLoaded', () => {

$$('[data-toast]').forEach(b =>
    b.addEventListener('click', () => toast(b.dataset.toast))
);

/* ---------- Appointments ---------- */

const af = $('#appointmentForm');

if (af) {
    const list = $('#appointmentsList');

    let saved = getStore('renalcare_appointments', [])
        .map(a => a.id ? a : { ...a, id: uid() });

    const dateInput = $('#apptDate');
    if (dateInput) dateInput.min = todayISO();

    const icons = {
        'جلسة تصفية': 'dialysis.svg',
        'تحاليل دورية': 'labs.svg'
    };

    const when = a => new Date(a.date + 'T' + (a.time || '00:00'));

    const fmt = a => {
        const d = new Date(a.date + 'T12:00');
        return isNaN(d)
            ? a.date
            : d.toLocaleDateString('ar-u-nu-latn', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric'
            });
    };

    const drawAppts = () => {
        if (!list) return;

        list.innerHTML = '';

        const now = new Date();

        const upcoming = saved
            .filter(a => when(a) >= now)
            .sort((x, y) => when(x) - when(y));

        const past = saved
            .filter(a => when(a) < now)
            .sort((x, y) => when(y) - when(x));

        [...upcoming, ...past].forEach(a => {
            const isPast = when(a) < now;

            const art = el('article', 'appt');
            const ic = el('div', 'appt-icon');

            const img = document.createElement('img');
            img.src = 'images/' + (icons[a.type] || 'doctor.svg');
            img.alt = a.type;

            ic.append(img);

            const info = el('div');
            info.append(
                el('h3', '', a.type),
                el('div', '', fmt(a)),
                el('div', '', a.time)
            );

            const rem = el('div', 'reminder');

            const none = a.reminder === 'بدون تذكير';

            rem.append(
                el(
                    'span',
                    'tag' + (isPast || none ? ' pink' : ''),
                    isPast ? 'انتهى' : none ? 'بدون تذكير' : 'التذكير المطلوب: ' + a.reminder
                )
            );

            if (!isPast && !none) {
                rem.append(
                    el('p', 'small muted', 'للتسجيل فقط (لا يصلك تنبيه)')
                );
            }

            const del = el('button', 'btn btn-outline small', 'حذف');
            del.type = 'button';

            del.onclick = () => {
                if (!window.confirm('هل تريد حذف هذا الموعد؟')) return;

                saved = saved.filter(x => x.id !== a.id);
                setStore('renalcare_appointments', saved);
                drawAppts();
                toast('تم حذف الموعد.');
            };

            rem.append(del);
            art.append(ic, info, rem);

            list.append(art);
        });
    };

    drawAppts();

    af.addEventListener('submit', e => {
        e.preventDefault();

        if (!dateInput || !dateInput.value) return; const time = $('#apptTime')?.value || '00:00';

        if (dateInput.value < todayISO()) {
            toast('اختر تاريخاً من اليوم فصاعداً.');
            return;
        }

        if (new Date(dateInput.value + 'T' + time) < new Date()) {
            toast('هذا الوقت مضى بالفعل، اختر وقتاً قادماً.');
            return;
        }

        saved.push({
            id: uid(),
            type: $('#apptType').value,
            date: dateInput.value,
            time: time,
            reminder: $('#apptReminder').value
        });

        setStore('renalcare_appointments', saved);
        af.reset();
        drawAppts();
        toast('تم حفظ الموعد على هذا الجهاز.');
    });
}

/* ---------- Fixed recipes and supplied nutrition values ---------- */

const recipeRoot = $('#dailyRecipeSections');
const mf = $('#mealFilter');

if (recipeRoot) {
    const groups = [
        {
            id: 'breakfast',
            name: 'الفطور',
            symbol: '☀️',
            recipes: [
                {
                    name: 'بيضة + زيت الزيتون + خبز baguette',
                    desc: 'بيضة واحدة + ملعقة زيت زيتون + قطعة صغيرة من خبز baguette (25g)',
                    photo: 'meal_egg.jpg',
                    v: { Kcal: '229', Ss: '1', Sc: '14', P: '9.1', L: '6', Fibre: '0.6', K: '95.5' }
                },
                {
                    name: 'بيضة مسلوقة مع المكسرات والبذور',
                    desc: 'بيضة مسلوقة + 5 حبات لوز + 2 حبات جوز + 10 بذور قرع',
                    photo: 'meal_egg_nuts.jpg',
                    v: { Kcal: '240', Ss: '4', Sc: '14', P: '12.7', L: '13.7', Fibre: '0.6', K: '165.2' }
                },
                {
                    name: 'جبن Cheezy مع الخبز وزيت الزيتون',
                    desc: 'قطعة جبن Cheezy + قطعة صغيرة من خبز baguette (25g) + ملعقة زيت زيتون',
                    photo: 'meal_cheese.jpg',
                    v: { Kcal: '229', Ss: '1', Sc: '14', P: '9.1', L: '10.5', Fibre: '0.6', K: '108.8' }
                },
                {
                    name: 'حليب نصف دسم مع الخبز والجبن',
                    desc: 'نصف كأس حليب نصف دسم + قطعة baguette (25g) + حصة جبن Cheezy + ملعقة زيت زيتون',
                    photo: 'meal_milk.jpg',
                    v: { Kcal: '240.3', Ss: '6.1', Sc: '15', P: '6.9', L: '11', Fibre: '0.6', K: '57.9' }
                }
            ]
        },
        {
            id: 'snack-am',
            name: 'وجبة خفيفة صباحية',
            symbol: '◉',
            recipes: [
                {
                    name: 'زبادي مع الزبدة والخبز',
                    desc: 'زبادي طبيعي + ملعقة صغيرة زبدة + قطعة خبز (25g)',
                    photo: 'meal_yogurt.jpg',
                    v: { Kcal: '168.7', Ss: '3.5', Sc: '48', P: '9.5', L: '9.3', Fibre: '0.6', K: '59.5' }
                }
            ]
        },
        {
            id: 'salad',
            name: 'سلطة',
            symbol: '🥗',
            recipes: [
                {
                    name: 'سلطة الخيار والبصل',
                    desc: 'خيار + بصل + ملعقة زيت زيتون',
                    photo: 'meal_salad_cucumber.jpg',
                    v: { Kcal: '186.6', Ss: '2.7', Sc: '0', P: '0.9', L: '13.5', Fibre: '1', K: '190' }
                }
            ]
        },
        {
            id: 'lunch',
            name: 'الغداء',
            symbol: '🍽',
            recipes: [
                {
                    name: 'طبق Macaroni بزيت الزيتون',
                    desc: '3 ملاعق كبيرة macaroni + ملعقة زيت زيتون',
                    photo: 'meal_pasta.jpg',
                    v: { Kcal: '195', Ss: '0.5', Sc: '29.7', P: '4.8', L: '5.2', Fibre: '2.3', K: '52' }
                },
                {
                    name: 'طبق Spaghetti بزيت الزيتون',
                    desc: '3 ملاعق كبيرة spaghetti + ملعقة زيت زيتون',
                    photo: 'meal_spaghetti.jpg',
                    v: { Kcal: '195', Ss: '0.5', Sc: '29.7' }
                },
                {
                    name: 'طبق عدس بزيت الزيتون',
desc: 'طبق عدس + ملعقة زيت زيتون',
                    photo: 'meal_lentils.jpg',
                    v: { Kcal: '394.5', Ss: '5.1', Sc: '15.3', P: '9.5', L: '32.2', Fibre: '4.3', K: '431.8' }
                }
            ]
        },
        {
            id: 'snack-pm',
            name: 'وجبة خفيفة مسائية',
            symbol: '☾',
            recipes: [
                {
                    name: 'سلطة الخس والبصل',
                    desc: 'خس + بصل + ملعقة زيت زيتون',
                    photo: 'meal_salad.jpg',
                    v: { Kcal: '147.5', Ss: '1.9', Sc: '0', P: '0.7', L: '14', Fibre: '0.3', K: '431.8' }
                }
            ]
        }
    ];

    const labels = {
        Kcal: 'Kcal',
        Ss: 'Ss',
        Sc: 'Sc',
        P: 'P',
        L: 'L',
        Fibre: 'Fibre',
        K: 'K'
    };

    const units = {
        Kcal: '',
        Ss: 'غ',
        Sc: 'غ',
        P: 'غ',
        L: 'غ',
        Fibre: 'غ',
        K: 'ملغ'
    };

    let showAll = false;

    const nowForMenu = new Date();

    const dayNumber = Math.floor(
        Date.UTC(
            nowForMenu.getFullYear(),
            nowForMenu.getMonth(),
            nowForMenu.getDate()
        ) / 86400000
    );

    function renderRecipes() {
        recipeRoot.innerHTML = '';

        groups.forEach(group => {
            const section = el('section', 'food-meal-row');
            section.dataset.meal = group.id;

            const label = el(
                'div',
                'food-meal-label' + (group.id.includes('snack') ? ' light' : '')
            );

            const n = group.recipes.length;
            const perDay = showAll ? n : Math.min(2, n);
            const start = (dayNumber + groups.indexOf(group) * 2) % n;

            const picked = Array.from(
                { length: perDay },
                (_, i) => group.recipes[(start + i) % n]
            );

            label.append(
                el('span', 'meal-symbol', group.symbol),
                el('strong', '', group.name),
                el('small', '', showAll ? 'كل الوصفات' : (n > 1 ? 'اختيارات اليوم' : 'اقتراح اليوم')),
                el('i')
            );

            const cards = el('div', 'food-cards');

            picked.forEach(recipe => {
                const card = el('article', 'food-recipe food-fixed-recipe');

                const img = document.createElement('img');
                img.src = 'images/' + recipe.photo;
                img.alt = recipe.name;
                img.loading = 'lazy';

                const title = el('h3', '', recipe.name);
                const desc = el('p', 'food-recipe-portion', recipe.desc);
                const values = el('div', 'food-nutrients food-fixed-values');

                Object.entries(recipe.v).forEach(([key, value]) => {
                    const item = el('span', 'food-value');
                    const sm = el('small', '', labels[key]);

                    if (units[key]) {
                        sm.append(el('em', '', '(' + units[key] + ')'));
                    }

                    item.append(sm, el('strong', '', value));
                    values.append(item);
                });

                card.append(img, title, desc, values);
                cards.append(card);
            });

            section.append(label, cards);
            recipeRoot.append(section);
        });

        applyRecipeFilter();
    }

    function applyRecipeFilter() {
        if (!mf) return;

        $$('.food-meal-row[data-meal]').forEach(r => {
            r.hidden = mf.value !== 'all' && r.dataset.meal !== mf.value;
        });
    }

    if (mf) mf.addEventListener('change', applyRecipeFilter);

    const ta = $('#toggleAll');

    if (ta) {
        ta.addEventListener('click', () => {
            showAll = !showAll;
            ta.textContent = showAll
                ? 'عرض اقتراحات اليوم فقط'
                : 'عرض كل الوصفات';

            renderRecipes();
        });
    }

    renderRecipes();
}

/* ---------- Support ---------- */
const sf = $('#supportForm');

if (sf) {
    const wrap = $('#supportPosts');

    const getPosts = async () => {
        try {
            const response = await fetch('./get_posts.php');

            if (!response.ok) {
                throw new Error('Failed to load posts');
            }

            const posts = await response.json();
            draw(posts);

        } catch (error) {
            console.error(error);
            toast('تعذر تحميل المشاركات.');
        }
    };

    const draw = (posts) => {
        if (!wrap) return;

        wrap.innerHTML = '';

        if (!posts.length) {
            wrap.append(
                el(
                    'div',
                    'card empty',
                    'لا توجد مشاركات بعد. كن أول من يشارك رسالة دعم للمجتمع.'
                )
            );
            return;
        }

        posts.forEach(p => {
            const article = el('article', 'card post');
            const avatar = el('div', 'avatar', '◉');

            avatar.setAttribute('aria-hidden', 'true');

            const body = el('div', 'post-body');

            body.append(
                el('h3', '', p.author_name),
                el('p', '', p.message),
                el('p', 'muted small', p.created_at)
            );

            article.append(avatar, body);
            wrap.append(article);
        });
    };

    getPosts();

    sf.addEventListener('submit', async e => {
        e.preventDefault();

        const messageInput = $('#supportMessage');
        if (!messageInput) return;

        const message = messageInput.value.trim();

        if (!message) return;

        try {
            const response = await fetch('./add_post.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    author_name: 'member',
                    message: message
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Error');
            }

            sf.reset();

            await getPosts();

            toast('تم نشر رسالتك بنجاح.');

        } catch (error) {
            console.error(error);
            toast('تعذر نشر الرسالة. حاول مرة أخرى.');
        }
    });
}
});