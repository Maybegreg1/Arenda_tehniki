/**
 * Privacy policy page — /privacy (Phase 3, Plan 05).
 *
 * Static Server Component — 152-ФЗ personal data processing policy.
 * 12 sections based on ms-piter.ru/privacy-policy structure (D-12), adapted for the customer.
 * Company details are left as placeholders — to be filled by the client/legal counsel (A5/D-12).
 * Section 7 has NO mention of payment systems (no online payments on this site).
 * Consent link from LeadForm and CallbackForm points here (D-11).
 *
 * B2B Russian copy, no exclamation marks (D-17).
 */

import type { Metadata } from 'next';
import Link from 'next/link';

export function generateMetadata(): Metadata {
  return {
    title: 'Политика конфиденциальности — аренда строительной техники',
    description: 'Политика обработки персональных данных в соответствии с Федеральным законом № 152-ФЗ.',
  };
}

export default function PrivacyPage() {
  return (
    <main className="w-full max-w-[1200px] mx-auto px-4 md:px-8 pt-12 md:pt-[48px] pb-16 md:pb-[64px]">
      <div className="max-w-[800px]">

        {/* Back link */}
        <Link
          href="/"
          className="inline-block mb-6 text-[14px] leading-[1.4] underline"
          style={{ color: '#A4A8B0' }}
        >
          ← Вернуться на главную
        </Link>

        {/* Page heading */}
        <h1
          className="text-[32px] font-bold leading-[1.2] mb-8"
          style={{ color: '#F2F3F5' }}
        >
          Политика конфиденциальности
        </h1>

        {/* Section 1 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            1. Общие положения
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Настоящая Политика конфиденциальности (далее — Политика) определяет порядок обработки и защиты персональных данных физических лиц, которые передаются Оператору при использовании настоящего сайта.
          </p>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Политика разработана в соответствии с требованиями Федерального закона от 27.07.2006 № 152-ФЗ «О персональных данных» и Федерального закона от 27.07.2006 № 149-ФЗ «Об информации, информационных технологиях и о защите информации».
          </p>
          <p
            className="text-[16px] leading-[1.7]"
            style={{ color: '#C9CDD4' }}
          >
            Использование сайта означает безоговорочное согласие пользователя с настоящей Политикой и условиями обработки его персональных данных. В случае несогласия с Политикой пользователь должен воздержаться от использования сайта.
          </p>
        </section>

        {/* Section 2 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            2. Оператор персональных данных
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператором персональных данных является:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>Наименование: <strong>[НАЗВАНИЕ КОМПАНИИ]</strong></li>
            <li style={{ marginBottom: '8px' }}>ИНН: <strong>[ИНН]</strong></li>
            <li style={{ marginBottom: '8px' }}>Юридический адрес: <strong>[ЮРИДИЧЕСКИЙ АДРЕС]</strong></li>
          </ul>
          <p
            className="text-[16px] leading-[1.7] mt-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператор самостоятельно или совместно с иными лицами организует и осуществляет обработку персональных данных, а также определяет цели обработки персональных данных, состав персональных данных, подлежащих обработке, действия (операции), совершаемые с персональными данными.
          </p>
        </section>

        {/* Section 3 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            3. Персональные данные, которые мы обрабатываем
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            В рамках работы настоящего сайта Оператор может обрабатывать следующие персональные данные, предоставленные пользователем добровольно:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>фамилия, имя;</li>
            <li style={{ marginBottom: '8px' }}>номер телефона;</li>
            <li style={{ marginBottom: '8px' }}>комментарий или описание задачи, указанные пользователем в форме обращения.</li>
          </ul>
          <p
            className="text-[16px] leading-[1.7] mt-3 mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Помимо сведений, предоставляемых пользователем напрямую, Оператор может получать данные, автоматически передаваемые в процессе использования сайта:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>IP-адрес пользователя;</li>
            <li style={{ marginBottom: '8px' }}>данные файлов cookie (при наличии);</li>
            <li style={{ marginBottom: '8px' }}>технические сведения об устройстве и браузере (тип браузера, операционная система).</li>
          </ul>
          <p
            className="text-[16px] leading-[1.7] mt-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператор не собирает специальные категории персональных данных (о расовой или национальной принадлежности, политических взглядах, религиозных или философских убеждениях, состоянии здоровья, биометрические данные) и не запрашивает данные о несовершеннолетних лицах.
          </p>
        </section>

        {/* Section 4 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            4. Цели обработки персональных данных
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператор обрабатывает персональные данные в следующих целях:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>обработка заявок на аренду строительной техники;</li>
            <li style={{ marginBottom: '8px' }}>организация обратного звонка по запросу пользователя;</li>
            <li style={{ marginBottom: '8px' }}>предоставление информации об условиях аренды и наличии техники;</li>
            <li style={{ marginBottom: '8px' }}>заключение и исполнение договора аренды;</li>
            <li style={{ marginBottom: '8px' }}>направление уведомлений, связанных с исполнением договора (при наличии).</li>
          </ul>
          <p
            className="text-[16px] leading-[1.7] mt-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператор не использует персональные данные для целей, не указанных в настоящем разделе, без получения дополнительного согласия пользователя.
          </p>
        </section>

        {/* Section 5 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            5. Правовые основания обработки
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Обработка персональных данных Оператором осуществляется на следующих правовых основаниях:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>согласие субъекта персональных данных на обработку его персональных данных (ст. 6, ч. 1, п. 1 Федерального закона № 152-ФЗ);</li>
            <li style={{ marginBottom: '8px' }}>заключение договора, стороной которого является субъект персональных данных, или заключение договора по инициативе субъекта персональных данных (ст. 6, ч. 1, п. 5 Федерального закона № 152-ФЗ);</li>
            <li style={{ marginBottom: '8px' }}>исполнение обязанностей, предусмотренных законодательством Российской Федерации (ст. 6, ч. 1, п. 2 Федерального закона № 152-ФЗ).</li>
          </ul>
        </section>

        {/* Section 6 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            6. Условия обработки и хранения
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Обработка персональных данных осуществляется с соблюдением принципов и правил, установленных Федеральным законом № 152-ФЗ.
          </p>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Персональные данные хранятся в течение срока, необходимого для достижения целей, указанных в разделе 4 настоящей Политики, либо до отзыва субъектом своего согласия на обработку персональных данных, если иное не предусмотрено действующим законодательством.
          </p>
          <p
            className="text-[16px] leading-[1.7]"
            style={{ color: '#C9CDD4' }}
          >
            Обработка персональных данных осуществляется преимущественно на территории Российской Федерации. Для приёма и фиксации заявок Оператор использует сторонние сервисы уведомлений и хранения данных (мессенджеры и облачные сервисы для работы с таблицами), серверы которых могут находиться за пределами Российской Федерации; в этом случае трансграничная передача персональных данных осуществляется с соблюдением требований статьи 12 Федерального закона № 152-ФЗ. [Перечень обработчиков и правовые основания трансграничной передачи уточняются при юридической проверке перед запуском.]
          </p>
        </section>

        {/* Section 7 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            7. Передача персональных данных третьим лицам
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператор не передаёт персональные данные третьим лицам, за исключением следующих случаев:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>передача уполномоченным органам государственной власти на основании законных требований и в порядке, предусмотренном законодательством Российской Федерации;</li>
            <li style={{ marginBottom: '8px' }}>передача лицам, участвующим в исполнении договора, — в той мере, в которой это необходимо для его исполнения, при условии соблюдения ими требований конфиденциальности;</li>
            <li style={{ marginBottom: '8px' }}>передача поставщикам сервисов уведомлений и хранения данных (мессенджеры, облачные сервисы для работы с таблицами), привлечённым для обработки и фиксации заявок, при условии соблюдения ими требований конфиденциальности и законодательства о персональных данных.</li>
          </ul>
          <p
            className="text-[16px] leading-[1.7] mt-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператор не осуществляет продажу, обмен или иную передачу персональных данных третьим лицам в коммерческих целях.
          </p>
        </section>

        {/* Section 8 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            8. Cookies
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Сайт может использовать файлы cookie — небольшие текстовые файлы, размещаемые на устройстве пользователя. Файлы cookie используются в целях:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>обеспечения корректной работы сайта и его отдельных функций;</li>
            <li style={{ marginBottom: '8px' }}>анализа посещаемости и улучшения работы сайта.</li>
          </ul>
          <p
            className="text-[16px] leading-[1.7] mt-3"
            style={{ color: '#C9CDD4' }}
          >
            Пользователь вправе запретить использование файлов cookie в настройках браузера. Отключение cookie может повлиять на корректность работы отдельных функций сайта, однако не лишает пользователя возможности оставить заявку.
          </p>
        </section>

        {/* Section 9 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            9. Права субъекта персональных данных
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            В соответствии с Федеральным законом № 152-ФЗ пользователь как субъект персональных данных имеет право:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>получать информацию об обработке своих персональных данных и их составе;</li>
            <li style={{ marginBottom: '8px' }}>требовать уточнения, блокирования или уничтожения персональных данных в случае их неполноты, устаревания, неточности или незаконного получения;</li>
            <li style={{ marginBottom: '8px' }}>отозвать согласие на обработку персональных данных;</li>
            <li style={{ marginBottom: '8px' }}>обжаловать действия или бездействие Оператора в уполномоченный орган по защите прав субъектов персональных данных.</li>
          </ul>
          <p
            className="text-[16px] leading-[1.7] mt-3"
            style={{ color: '#C9CDD4' }}
          >
            Для реализации указанных прав пользователь вправе направить обращение по контактным данным, указанным в разделе 12 настоящей Политики. Оператор рассматривает обращения в сроки, установленные законодательством.
          </p>
        </section>

        {/* Section 10 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            10. Защита персональных данных
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператор принимает необходимые организационные и технические меры для защиты персональных данных от несанкционированного или случайного доступа, уничтожения, изменения, блокирования, копирования, распространения, а также от иных неправомерных действий с персональными данными.
          </p>
          <p
            className="text-[16px] leading-[1.7]"
            style={{ color: '#C9CDD4' }}
          >
            Передача персональных данных при работе с сайтом осуществляется по защищённому соединению. Доступ к персональным данным предоставляется только уполномоченным сотрудникам, которые обязаны соблюдать требования конфиденциальности.
          </p>
        </section>

        {/* Section 11 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            11. Изменение политики конфиденциальности
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            Оператор вправе вносить изменения в настоящую Политику. Актуальная версия Политики размещается на настоящей странице сайта.
          </p>
          <p
            className="text-[16px] leading-[1.7]"
            style={{ color: '#C9CDD4' }}
          >
            Продолжение пользователем использования сайта после вступления изменений в силу означает его согласие с обновлённой Политикой. Рекомендуем периодически проверять данную страницу на наличие изменений.
          </p>
        </section>

        {/* Section 12 */}
        <section>
          <h2
            className="text-[24px] font-bold leading-[1.25] mt-8 mb-4"
            style={{ color: '#F2F3F5' }}
          >
            12. Контактная информация
          </h2>
          <p
            className="text-[16px] leading-[1.7] mb-3"
            style={{ color: '#C9CDD4' }}
          >
            По вопросам, связанным с обработкой персональных данных, а также для реализации прав субъекта персональных данных, пользователь может обратиться к Оператору по следующим контактным данным:
          </p>
          <ul
            className="text-[16px] leading-[1.7] list-disc"
            style={{ color: '#C9CDD4', paddingLeft: '24px' }}
          >
            <li style={{ marginBottom: '8px' }}>
              Электронная почта:{' '}
              <a
                href="mailto:[EMAIL ДЛЯ ОБРАЩЕНИЙ]"
                className="underline text-[#F2F3F5] hover:text-[#F5A623] transition-colors"
              >
                [EMAIL ДЛЯ ОБРАЩЕНИЙ]
              </a>
            </li>
            <li>
              Телефон: <strong>[ТЕЛЕФОН ДЛЯ ОБРАЩЕНИЙ]</strong>
            </li>
          </ul>
        </section>

      </div>
    </main>
  );
}
