# Backend handoff — Woodtech

Документ для перехода на **Symfony 7 + Twig + Doctrine ORM + EasyAdmin 4**.  
Цель: сохранить текущий дизайн и поведение, получить управляемый контент и формы.

## 1. Рекомендуемый стек

| Слой | Выбор | Почему |
|---|---|---|
| PHP | 8.3 | Актуальная версия Symfony 7 |
| Framework | Symfony 7.x | Стандарт для проекта |
| Шаблоны | Twig | Нативно для Symfony и EasyAdmin |
| ORM | Doctrine ORM + migrations | Сущности, связи, версионирование схемы |
| Админка | EasyAdmin 4 | CRUD почти без кастомного кода |
| Ассеты | AssetMapper | Проект без Node/SCSS; проще, чем Encore |
| Изображения | LiipImagineBundle | WebP/AVIF, миниатюры, кэш |
| Формы | Symfony Form + Validator | CSRF, валидация, повторное использование |
| Почта | Symfony Mailer | Уведомления менеджерам и пользователю |
| Поиск/фильтры | EasyAdmin filters | Без отдельного поискового движка |
| БД | PostgreSQL 16 или MySQL 8 | Любая; примеры под PostgreSQL |

Если позже понадобится SCSS/PostCSS — заменить AssetMapper на Webpack Encore, но для текущего CSS это не требуется.

## 2. Карта контента

### 2.1 SiteSetting (singleton)

| Поле | Тип | Обязательно | Примечание |
|---|---|---|---|
| siteName | string(100) | да | Woodtech |
| logo | image | нет | SVG/PNG |
| phone | string(30) | да | +7 (499) 246-75-32 |
| email | string(180) | да | для писем |
| address | string(255) | да | Москва, пр. Скулатова, 224, оф. 3 |
| mapEmbed | text | нет | iframe/координаты |
| footerAbout | text | да | текст «Коротко о нас» |
| footerSocialText | text | да | текст в блоке соцсетей |
| defaultSeoTitle | string(255) | да | шаблон title |
| defaultSeoDescription | text | нет | description по умолчанию |
| ogImage | image | нет | картинка для соцсетей |

В EasyAdmin — один CRUD без `New`/`Delete`.

### 2.2 SeoMetadata (embeddable или поля в сущностях)

| Поле | Тип | Примечание |
|---|---|---|
| seoTitle | string(255) | если пусто — title сущности |
| seoDescription | text | до 160–180 символов |
| ogImage | image | 1200×630 |
| canonicalUrl | string(255) | обычно генерируется |
| noIndex | bool | для служебных страниц |

Для MVP можно встроить поля в `Page`, `Project`, `BlogPost`, `Service`. Embeddable `SeoMetadata` уменьшит дублирование.

### 2.3 Page

Статические страницы: главная, услуги (общая), компания, контакты, политика.

| Поле | Тип | Обязательно |
|---|---|---|
| slug | string(180), unique | да |
| title | string(255) | да |
| h1 | string(255) | да |
| intro | text | нет |
| content | text/JSON | нет |
| seo | SeoMetadata | нет |
| isPublished | bool | да |
| updatedAt | datetime | авто |

Для гибких блоков: `PageBlock` (type, sort, data JSON) — только если реально нужен page builder. Для корпоративного сайта проще фиксированные Twig-шаблоны.

### 2.4 Project

| Поле | Тип | Обязательно | Связь |
|---|---|---|---|
| title | string(255) | да | |
| slug | string(180), unique | да | |
| address | string(255) | да | |
| client | string(150) | нет | |
| area | decimal(8,2) | нет | кв. м |
| ceilingHeight | decimal(5,2) | нет | м |
| wallThickness | string(50) | нет | см |
| developmentTime | string(100) | нет | «3 недели» |
| description | text | да | HTML из TextEditor |
| coverImage | image | да | 1120×630 |
| gallery | OneToMany ProjectImage | нет | |
| architect | ManyToOne TeamMember | нет | |
| publishedAt | datetime | нет | |
| isPublished | bool | да | |
| sortOrder | int | да | |
| seo | SeoMetadata | нет | |

### 2.5 ProjectImage

| Поле | Тип | Обязательно |
|---|---|---|
| project | ManyToOne Project | да |
| image | image | да |
| alt | string(255) | да |
| sortOrder | int | да |

### 2.6 BlogPost

| Поле | Тип | Обязательно |
|---|---|---|
| title | string(255) | да |
| slug | string(180), unique | да |
| excerpt | text | да |
| content | text | да |
| coverImage | image | да |
| author | ManyToOne TeamMember/User | нет |
| category | ManyToOne BlogCategory | нет |
| tags | ManyToMany BlogTag | нет |
| publishedAt | datetime | да |
| isPublished | bool | да |
| readingTime | int | нет |
| seo | SeoMetadata | нет |

### 2.7 Service

| Поле | Тип | Обязательно |
|---|---|---|
| title | string(255) | да |
| slug | string(180), unique | да |
| excerpt | text | да |
| description | text | нет |
| image | image | да |
| icon | string(100) | нет |
| sortOrder | int | да |
| isPublished | bool | да |
| seo | SeoMetadata | нет |

### 2.8 Partner

| Поле | Тип | Обязательно |
|---|---|---|
| name | string(150) | да |
| logo | image | да |
| description | text | да |
| url | string(255) | нет |
| sortOrder | int | да |
| isPublished | bool | да |

### 2.9 Benefit

| Поле | Тип | Обязательно |
|---|---|---|
| title | string(150) | да |
| text | text | да |
| icon | image/string | нет |
| sortOrder | int | да |
| isPublished | bool | да |

### 2.10 TeamMember

| Поле | Тип | Обязательно |
|---|---|---|
| name | string(150) | да |
| role | string(150) | да |
| photo | image | нет |
| bio | text | нет |
| sortOrder | int | да |
| isPublished | bool | да |

### 2.11 HeroSlide

| Поле | Тип | Обязательно |
|---|---|---|
| image | image | да |
| title | string(100) | нет |
| subtitle | string(255) | нет |
| link | string(255) | нет |
| sortOrder | int | да |
| isActive | bool | да |

### 2.12 MenuItem

| Поле | Тип | Обязательно |
|---|---|---|
| label | string(100) | да |
| routeName | string(100) | нет |
| url | string(255) | нет |
| parent | ManyToOne self | нет |
| sortOrder | int | да |
| isActive | bool | да |
| openInNewTab | bool | да |

### 2.13 SocialLink

| Поле | Тип | Обязательно |
|---|---|---|
| network | enum (instagram, vk, fb, tw) | да |
| url | string(255) | да |
| icon | string(100) | нет |
| sortOrder | int | да |
| isActive | bool | да |

### 2.14 FeedbackRequest

| Поле | Тип | Обязательно |
|---|---|---|
| type | enum (request, feedback) | да |
| name | string(100) | да |
| phone | string(30) | да |
| email | string(180) | нет |
| message | text | нет |
| pageUrl | string(255) | нет |
| consent | bool | да |
| status | enum (new, in_progress, done, spam) | да |
| createdAt | datetime | авто |
| processedAt | datetime | нет |
| managerNote | text | нет |

### 2.15 User (админ)

| Поле | Тип | Примечание |
|---|---|---|
| email | string(180), unique | логин |
| roles | json | ROLE_ADMIN / ROLE_EDITOR / ROLE_MANAGER |
| password | string | хэш |
| name | string(150) | отображаемое имя |
| isActive | bool | блокировка |

## 3. Twig-структура

```text
templates/
  base.html.twig
  layout/
    header.html.twig
    footer.html.twig
    mobile-menu.html.twig
  partials/
    seo.html.twig
    breadcrumbs.html.twig
    flash.html.twig
    pagination.html.twig
    modal/request.html.twig
    forms/request.html.twig
    forms/feedback.html.twig
    cards/project.html.twig
    cards/blog.html.twig
    cards/service.html.twig
    cards/partner.html.twig
    cards/benefit.html.twig
    cards/team.html.twig
  pages/
    home.html.twig
    services/index.html.twig
    projects/index.html.twig
    projects/show.html.twig
    blog/index.html.twig
    blog/show.html.twig
    company/about.html.twig
    company/benefits.html.twig
    company/partners.html.twig
    company/feedback.html.twig
    errors/404.html.twig
    errors/500.html.twig
  admin/
    dashboard.html.twig (если нужен кастом)
```

`base.html.twig`:

- `block title`
- `block meta` (canonical, OG, Twitter, JSON-LD)
- `block styles`
- include header
- `block body`
- include footer
- include modal request
- `block modals`
- `block scripts`

Параметры partials:

- `header`: `menu`, `socials`, `settings`, `currentRoute`.
- `footer`: `settings`, `footerMenu`, `servicesMenu`, `socials`.
- `cards/project`: `project`, `showAddress`.
- `cards/blog`: `post`.
- `cards/service`: `service`.
- `pagination`: `pager` (Pagerfanta) и `route`.
- `forms/request`: `form`.
- `forms/feedback`: `form`.

## 4. Маршруты и редиректы

| Старый URL | Новый URL | Код |
|---|---|---|
| `/index.html` | `/` | 301 |
| `/projects.html` | `/projects` | 301 |
| `/project.html` | `/projects/{slug}` | 301 |
| `/services.html` | `/services` | 301 |
| `/blog.html` | `/blog` | 301 |
| `/blog-post.html` | `/blog/{slug}` | 301 |
| `/company-about.html` | `/company/about` | 301 |
| `/company-benefits.html` | `/company/benefits` | 301 |
| `/company-partners.html` | `/company/partners` | 301 |
| `/company-feedback.html` | `/company/feedback` | 301 |

Дополнительно:

- `POST /request` — модалка «Оформить заявку».
- `POST /feedback` — форма обратной связи.
- `GET /sitemap.xml`.
- `GET /robots.txt`.
- `GET /admin` — EasyAdmin.
- `GET /admin/login` — вход.
- 404/500 — кастомные шаблоны.

Политика: без завершающего слэша; при необходимости — 301 на канонический вариант. Для `project.html` и `blog-post.html` нужен конкретный slug; если контент ещё не перенесён — временно 301 на `/projects` и `/blog`, затем на статью.

## 5. Формы

### 5.1 RequestType (модалка)

| Поле | Тип | Валидация |
|---|---|---|
| name | TextType | NotBlank, Length(2,100) |
| phone | TelType | NotBlank, Regex(phone) |
| consent | CheckboxType | IsTrue |
| pageUrl | HiddenType | Length(max 255) |
| website | HoneyPot | должен быть пустым |
| submittedAt | HiddenType | timestamp |

### 5.2 FeedbackType

| Поле | Тип | Валидация |
|---|---|---|
| name | TextType | NotBlank, Length(2,100) |
| phone | TelType | NotBlank, Regex(phone) |
| email | EmailType | Email, необязательно |
| message | TextareaType | NotBlank, Length(10,5000) |
| consent | CheckboxType | IsTrue |
| website | HoneyPot | пусто |
| submittedAt | HiddenType | timestamp |

### 5.3 Поведение

- CSRF включён.
- `novalidate` можно оставить для единого вида, но серверная валидация обязательна.
- Honeypot + минимальное время заполнения (2 сек) + rate limit по IP/телефону.
- Сохранение в `FeedbackRequest`.
- Письмо менеджеру через `NotificationEmail`, `Reply-To` — пользователь.
- PRG: redirect + flash при обычной отправке.
- AJAX: JSON `{ ok, message, errors }`, обновление статуса, без перезагрузки; fallback на PRG.
- Согласие на обработку персональных данных: чекбокс + ссылка на политику, сохранять `consentAt`.
- Ошибки: `aria-invalid`, `aria-describedby`, фокус на первом невалидном поле.
- Кнопка блокируется на время отправки.

## 6. Изображения

### 6.1 Хранение

```text
public/uploads/
  projects/covers/
  projects/gallery/
  blog/
  services/
  team/
  partners/
  hero/
  seo/
```

### 6.2 Загрузка

- `ImageField` с `setUploadDir('public/uploads/...')`, `setBasePath('uploads/...')`.
- Имя: `[slug]-[random].[ext]`.
- Валидация: `Image`, mimeTypes jpeg/png/webp/avif, maxSize 5M, min/max dimensions.
- Удаление старых файлов при замене/удалении — Doctrine listener.
- Alt-текст — отдельное поле у `ProjectImage`; у остальных — fallback на title.

### 6.3 Производные (LiipImagine)

| Фильтр | Размер | Где |
|---|---|---|
| hero | 1920w, 1600w, 1280w | главная |
| project_cover | 1120×630 | карточка/страница проекта |
| project_thumb | 720w | плитки |
| blog_card | 660×420 | блог |
| blog_cover | 1120w | статья |
| service_card | 540×508 | услуги |
| team_photo | 210×210 | команда |
| partner_logo | max 300w | партнёры |
| og | 1200×630 | соцсети |

- Форматы: WebP/AVIF + JPEG fallback.
- `<picture>` с `source type="image/webp"` и `img` fallback.
- `width`/`height` из метаданных, `loading="lazy"` ниже первого экрана, `fetchpriority="high"` для LCP.
- Кэш производных: долгий `Cache-Control`, версионирование через LiipImagine.

## 7. EasyAdmin

### 7.1 CRUD-контроллеры

| Сущность | CRUD | Особенности |
|---|---|---|
| Project | ProjectCrudController | cover, gallery CollectionField, architect, SEO, publish, sort |
| ProjectImage | внутри Project | CollectionField, без отдельного меню |
| BlogPost | BlogPostCrudController | TextEditor, cover, author, category, tags, publish |
| BlogCategory | BlogCategoryCrudController | сортировка |
| BlogTag | BlogTagCrudController | сортировка |
| Service | ServiceCrudController | image, icon, sort, publish |
| Partner | PartnerCrudController | logo, url, sort |
| Benefit | BenefitCrudController | icon, sort |
| TeamMember | TeamMemberCrudController | photo, bio, sort |
| HeroSlide | HeroSlideCrudController | image, sort, active |
| MenuItem | MenuItemCrudController | self-relation, sort |
| SocialLink | SocialLinkCrudController | ChoiceField network, url |
| SiteSetting | SiteSettingCrudController | singleton, без New/Delete |
| FeedbackRequest | FeedbackRequestCrudController | read-only, статус, фильтры |
| User | UserCrudController | роли, пароль |

### 7.2 Пример полей ProjectCrud

- `TextField::new('title')`
- `SlugField::new('slug')->setTargetFieldName('title')`
- `TextField::new('address')`
- `TextField::new('client')`
- `IntegerField::new('area')`
- `TextField::new('ceilingHeight')`
- `TextField::new('wallThickness')`
- `TextField::new('developmentTime')`
- `TextEditorField::new('description')`
- `ImageField::new('coverImage')->setUploadDir('public/uploads/projects/covers')->setBasePath('uploads/projects/covers')`
- `CollectionField::new('gallery')->setEntryType(ProjectImageType::class)->allowAdd()->allowDelete()`
- `AssociationField::new('architect')->autocomplete()`
- `BooleanField::new('isPublished')`
- `IntegerField::new('sortOrder')`
- `DateTimeField::new('publishedAt')`
- SEO-поля.

### 7.3 Общие настройки

- `configureCrud`: `setEntityLabelInSingular/Plural`, `setPageTitle`, `setDefaultSort`, `setSearchFields`, `setPaginatorPageSize(20)`.
- `configureFilters`: `BooleanFilter`, `DateTimeFilter`, `EntityFilter`.
- `configureActions`: `Action::new('preview')->linkToRoute('project_show', ['slug' => 'entity.slug'])`, publish/unpublish, mark processed.
- `configureMenuItems`: иконки, подменю «Контент», «Заявки», «Настройки».
- Сортировка: `sortOrder` + действия «выше/ниже»; drag-and-drop — только через отдельный bundle, если нужно.
- Удаление файлов: listener на `preRemove`/`preUpdate`.

### 7.4 Роли

- `ROLE_ADMIN` — всё.
- `ROLE_EDITOR` — контент, без пользователей и настроек.
- `ROLE_MANAGER` — заявки, без контента.
- Voters — если нужен доступ по проектам/авторам.
- Firewall `admin`, form_login, remember_me, throttling, 2FA при необходимости.

## 8. Инфраструктура

### 8.1 Структура

```text
bin/
config/
  packages/
  routes/
  services.yaml
migrations/
public/
  index.php
  images/
  uploads/
  robots.txt
src/
  Controller/
  Entity/
  Form/
  Repository/
  Controller/Admin/
  Service/
  EventListener/
templates/
assets/
  styles/
  scripts/
  fonts/
  icons/
var/
vendor/
```

### 8.2 AssetMapper

- Перенести `styles/` → `assets/styles/`, `scripts/` → `assets/scripts/`.
- Шрифты и иконки оставить в `assets/fonts`, `assets/icons`.
- Сохранить preload начертаний 400/500/800: навигация использует 500, без preload пункты меню сдвигаются при подмене шрифта.
- В Twig: `{{ asset('styles/main.css') }}` / `{{ asset('scripts/main.js') }}` (или `importmap` для JS-модулей).
- CSS `url('../fonts/...')` продолжит работать при сохранении структуры.
- `php bin/console asset-map:compile` на деплое.

### 8.3 Окружение

- `APP_ENV`, `APP_SECRET`, `DATABASE_URL`, `MAILER_DSN`, `DEFAULT_URI`, `UPLOAD_DIR`.
- Секреты — только в `.env.local`, не в репозитории.
- `public/` — docroot; `var/` — writable.
- HTTPS обязателен.

### 8.4 Деплой

```bash
composer install --no-dev --optimize-autoloader
php bin/console doctrine:migrations:migrate --no-interaction
php bin/console cache:clear
php bin/console asset-map:compile
php bin/console lint:twig templates
php bin/console lint:yaml config
php bin/console lint:container
php bin/console debug:router
```

Nginx/Apache: docroot `public`, кэш для `/assets` и `/media/cache`, gzip/brotli, security headers.

## 9. SEO, i18n, безопасность

### SEO

- Абсолютные canonical/og:url/og:image из `DEFAULT_URI`.
- `sitemap.xml` — контроллер, выборка опубликованных проектов/статей/страниц.
- `robots.txt` — Allow + Sitemap.
- JSON-LD: Organization/WebSite на главной, BreadcrumbList на внутренних, Article на статье, ImageObject для проектов.
- 301-редиректы со старых `.html` URL.
- 404/500 шаблоны.
- `noIndex` для админки, спасибо-страниц, служебных.

### i18n

Сейчас `ru`. Если появится `en`:

- `_locale` в маршрутах: `/{_locale}/projects`.
- Отдельные translation-сущности или `knplabs/doctrine-behaviors`.
- EasyAdmin — переключатель локали и поля переводов.
- `hreflang`, локализованный sitemap.

### Безопасность

- CSRF на всех формах.
- Валидация и экранирование Twig (без `|raw` для пользовательского HTML).
- Ограничение загрузок.
- Rate limit форм.
- Honeypot.
- Security headers: CSP, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, HSTS.
- Логирование заявок и ошибок.
- Бэкапы БД и uploads.

## 10. Порядок миграции

1. Создать Symfony-проект, установить EasyAdmin, настроить `.env`.
2. Настроить security и `ROLE_ADMIN`.
3. Подключить AssetMapper, перенести `assets/`.
4. Создать сущности, миграции, фикстуры с текущим контентом.
5. Создать CRUD-контроллеры EasyAdmin.
6. Перевести `base`, header, footer, mobile-menu, modal на Twig.
7. Перевести страницы, заменить хардкод на сущности.
8. Подключить формы, почту, БД, CSRF.
9. Настроить LiipImagine и `<picture>`.
10. SEO: canonical, OG, sitemap, JSON-LD, 301.
11. QA: Lighthouse/axe/W3C, 60 viewport-проверок, клавиатура, reduced motion.
12. Деплой и мониторинг.

## 11. Критерии готовности

- [ ] Все сущности и связи описаны и созданы.
- [ ] Все страницы рендерятся из БД.
- [ ] В админке редактируются проекты, блог, услуги, партнёры, преимущества, команда, hero, меню, соцсети, настройки.
- [ ] Заявки сохраняются в БД и приходят на почту.
- [ ] Формы защищены CSRF, honeypot и rate limit.
- [ ] Изображения загружаются, валидируются и удаляются.
- [ ] Canonical/OG/sitemap/JSON-LD корректны.
- [ ] Старые URL отдают 301.
- [ ] Нет ошибок консоли, 404 и горизонтального скролла.
- [ ] Клавиатура, модалка, меню и формы доступны.
- [ ] Lighthouse/axe без критичных ошибок.
- [ ] Дизайн визуально не изменился без согласования.
