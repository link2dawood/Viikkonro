import { Fragment } from "react";
import { Link, useParams } from "react-router-dom";
import SEO from "../components/SEO";
import QuickFacts from "../components/QuickFacts";
import AdSlot from "../components/AdSlot";
import {
  EasterDaysTable,
  HelatorstaiHistory,
  HolidayCountdown,
  LeaveOptionsTable,
  UpcomingYearsTable,
  VappuBackground,
} from "../components/HolidayKeywordSections";
import {
  PRERENDER_MAX_YEAR,
  PRERENDER_MIN_YEAR,
  fmtDayRangeFi,
  fmtFullFi,
  dateFromDayKey,
} from "../components/dateUtils";
import {
  easterHolidays,
  EASTER_SLUGS,
  helatorstaiPlanning,
  holidayFaqs,
  holidayPageFor,
  holidayPageMeta,
  holidayWeekLinks,
  juhannusPlanning,
  juhannusTiming,
  loppiainenBridge,
  relatedHolidays,
  seasonalLandingFor,
  vappuDayOff,
  vappuHelatorstai,
  vappuPlanning,
} from "../data/holidayPages";
import { HOLIDAY_LEGAL_BASIS } from "../data/holidays";
import { canonicalFor, CONTENT_UPDATED_FI } from "../data/seo";
import { CONFIDENCE, pageConfidenceTier } from "../data/schoolHolidayPages";
import UpcomingCalendarPromo from "../components/UpcomingCalendarPromo";
import NotFound from "./NotFound";

const fmtDayMonthFi = (date) => `${date.getDate()}.${date.getMonth() + 1}.`;

const NamedHoliday = () => {
  const { holidayYear, holidaySlug } = useParams();
  const year = holidayYear?.match(/^pyhat-(\d{4})$/)?.[1];
  const page = holidayPageFor(year, holidaySlug);
  if (!page) return <NotFound />;

  const meta = holidayPageMeta(page.year, page.slug);
  const faqs = holidayFaqs(page);
  const status = page.official ? "Virallinen pyhäpäivä" : "Vietetty juhlapäivä";
  // Shared with prerender.js's structured-data `mentions` so the visible
  // links and the schema references point at exactly the same URLs.
  const links = holidayWeekLinks(page);
  // The richer seasonal landing page for this holiday, where one exists.
  const landing = seasonalLandingFor(page);
  // Only stated for the 2 of 15 holidays with an independently confirmed,
  // holiday-specific Finlex citation (see HOLIDAY_LEGAL_BASIS) — the other
  // 13 fall under the Church Act or a different instrument not individually
  // re-verified here, so nothing is stated for them rather than guessed.
  const legalBasis = HOLIDAY_LEGAL_BASIS[page.displayName];
  const easter = EASTER_SLUGS.includes(page.slug) ? easterHolidays(page.year) : null;
  const vappu = vappuPlanning(page);
  const vappuWeek = vappu && vappuHelatorstai(page);
  const helatorstai = helatorstaiPlanning(page);
  const juhannus = juhannusPlanning(page);
  const bridge = loppiainenBridge(page);
  const isEaster = page.slug === "paasiaispaiva";

  return (
    <section className="app">
      <SEO {...meta} canonical={canonicalFor(page.path)} />
      <div className="breadcrumb">
        <Link to="/">Etusivu</Link> /{" "}
        <Link to={`/pyhapaivat-${page.year}`}>Pyhäpäivät {page.year}</Link> /{" "}
        {page.heading}
      </div>

      <h1>{page.heading} {page.year}</h1>

      <div className="prose">
        <p className="lead answer-sentence">
          <strong>
            {isEaster ? (
              <>
                Pääsiäinen {page.year} on {fmtDayRangeFi(easter[0].date, easter[2].date)}
                {page.year}: pitkäperjantai {fmtDayMonthFi(easter[0].date)}, pääsiäispäivä
                sunnuntaina {fmtDayMonthFi(page.date)} ja toinen pääsiäispäivä{" "}
                {fmtDayMonthFi(easter[2].date)}
              </>
            ) : juhannus ? (
              <>
                Juhannus {page.year} on viikolla {page.week}: juhannusaatto on perjantaina{" "}
                {fmtFullFi(page.date)} ja juhannuspäivä lauantaina {fmtFullFi(juhannus.jpDate)}.
              </>
            ) : (
              <>
                {page.displayName} {page.year} on {page.weekdayEssive}{" "}
                {fmtFullFi(page.date)} ja kuuluu viikkoon {page.week}.
              </>
            )}
          </strong>
        </p>
        <HolidayCountdown page={page} />

        <QuickFacts
          title={`${page.heading} ${page.year} lyhyesti`}
          facts={[
            { label: "Pyhäpäivä", value: page.displayName },
            { label: "Päivämäärä", value: fmtFullFi(page.date) },
            { label: "Viikonpäivä", value: page.weekday },
            {
              label: "Viikkonumero",
              value: <Link to={links.week.path}>{links.week.label}</Link>,
            },
            {
              label: "Kuukausi",
              value: <Link to={links.month.path}>{links.month.name}</Link>,
            },
            { label: "Asema", value: status },
            { label: "Tyyppi", value: page.kind },
          ]}
        />

        <p className="note-soft">Sisältö päivitetty {page.updated ? fmtFullFi(dateFromDayKey(page.updated)) : CONTENT_UPDATED_FI}.</p>

        <AdSlot placement="holiday-after-facts" />

        <h2>Milloin {page.heading.toLowerCase()} on vuonna {page.year}?</h2>
        <p>
          {page.displayName} on {page.weekdayEssive} {fmtFullFi(page.date)}.
          {" "}{page.rule} Vuonna {page.year} päivä on {page.kind}.
        </p>

        {easter && (
          <>
            <h2>Pääsiäinen {page.year}: kaikki pääsiäisen pyhät</h2>
            {isEaster && <EasterDaysTable page={page} />}
            {!isEaster && <ul>
              {easter.map((item) => (
                <li key={item.slug}>
                  {item.slug === page.slug ? (
                    <strong>{item.displayName}</strong>
                  ) : (
                    <Link to={item.path}>{item.displayName}</Link>
                  )}
                  : {item.weekday.toLowerCase()} {fmtFullFi(item.date)},{" "}
                  <Link to={`/viikko-${item.week}-${item.weekYear}`}>viikko {item.week}</Link>
                </li>
              ))}
            </ul>}
            {page.slug === "paasiaispaiva" && page.year === 2027 && (
              <div className="panel">
                <div className="now-label">Kesäaika ja pääsiäinen 2027</div>
                <p>
                  Kesäaikaan siirtyminen osuu vuonna 2027 pääsiäisyölle sunnuntaina 28.3.2027.
                  Kelloja siirretään tunti eteenpäin kello 03.00. Katso lisätiedot{" "}
                  <Link to={`/kesaaika-${page.year}`}>kesäaika {page.year}</Link> -sivulta.
                </p>
              </div>
            )}
            {isEaster && (
              <>
                <h2>Montako vapaapäivää pääsiäisestä {page.year} saa?</h2>
                <p>
                  Pitkäperjantaista toiseen pääsiäispäivään on neljä vapaapäivää peräkkäin ilman
                  yhtään lomapäivää. Lomapäivillä vapaata voi jatkaa kumpaankin suuntaan:
                </p>
                <LeaveOptionsTable page={page} />
              </>
            )}
          </>
        )}

        {vappu && (
          <>
            <h2>Onko vappu {page.year} vapaapäivä?</h2>
            <p>{vappuDayOff(page).day}</p>

            <h2>Onko vappuaatto {page.year} vapaapäivä?</h2>
            <p>{vappuDayOff(page).eve}</p>

            <h2>Vapun {page.year} vapaat ja lomapäivät</h2>
            {vappuWeek && (
              <p>
                Vuonna {page.year} <Link to={vappuWeek.path}>helatorstai</Link> on heti vapun
                jälkeisellä viikolla, torstaina {fmtFullFi(vappuWeek.date)}. Siksi samoilla
                lomapäivillä saa molemmat juhlat samaan vapaaseen.
              </p>
            )}
            <LeaveOptionsTable page={page} />
          </>
        )}

        {bridge && (
          <>
            <h2>Loppiainen {page.year}: 6 päivää vapaata kahdella lomapäivällä</h2>
            <p>
              Uudenvuodenpäivä 1.1.{page.year} on perjantai ja loppiainen 6.1. keskiviikko.
              Kun otat vapaaksi maanantain 4.1. ja tiistain 5.1., olet vapaalla yhtäjaksoisesti
              perjantaista 1.1. keskiviikkoon 6.1. Ottamalla vapaaksi myös 7.-8.1. vapaa jatkuu
              sunnuntaihin 10.1., yhteensä 10 päivää. Luvut koskevat maanantaista perjantaihin
              tehtävää työviikkoa.
            </p>
            {landing && (
              <p>
                Katso myös kauppojen aukioloajat:{" "}
                <Link to={landing.path}>{landing.label}</Link>.
              </p>
            )}
          </>
        )}

        <AdSlot placement="holiday-mid-1" />

        <h2>Mille viikolle {page.displayName.toLowerCase()} {page.year} osuu?</h2>
        <p>
          Päivä kuuluu ISO 8601 -kalenterissa{" "}
          <Link to={links.week.path}>
            viikkoon {page.week} vuonna {page.weekYear}
          </Link>.
          Suomessa viikko alkaa maanantaina ja päättyy sunnuntaina. Katso{" "}
          <Link to={links.month.path}>{links.month.label} viikot kokonaisuudessaan</Link>.
        </p>

        <AdSlot placement="holiday-mid-2" />

        <h2>Onko {page.displayName.toLowerCase()} virallinen pyhäpäivä?</h2>
        <p>
          {page.official
            ? `${page.displayName} on Suomessa virallinen pyhäpäivä.`
            : `${page.displayName} ei ole Suomessa virallinen pyhäpäivä, vaikka se on monilla työpaikoilla vapaa tai tavallista lyhyempi työpäivä.`}
          {" "}Kaikki vuoden päivät ja niiden asema löytyvät{" "}
          <Link to={`/pyhapaivat-${page.year}`}>pyhäpäivien {page.year} listasta</Link>.
        </p>

        <AdSlot placement="holiday-tail" />

        <h2>Miten {page.genitive.toLowerCase()} päivämäärä määräytyy?</h2>
        <p>{page.rule}</p>
        {isEaster && (
          <p>
            Pääsiäispäivä voi osua 22. maaliskuuta ja 25. huhtikuuta välille. Samasta päivästä
            lasketaan myös <Link to={`/laskiainen-${page.year}`}>laskiainen</Link>,{" "}
            <Link to={`/pyhat-${page.year}/helatorstai`}>helatorstai</Link> ja{" "}
            <Link to={`/pyhat-${page.year}/helluntaipaiva`}>helluntai</Link>.
          </p>
        )}
        {page.slug === "juhannuspaiva" && (
          <p>
            Juhannuspäivää edeltävä perjantai on juhannusaatto. Koko juhlan päivämäärät, vapaat ja
            liputusajat ovat sivulla{" "}
            <Link to={`/pyhat-${page.year}/juhannusaatto`}>juhannus {page.year}</Link>.
          </p>
        )}
        {(isEaster || page.slug === "loppiainen") && <UpcomingYearsTable page={page} />}

        {legalBasis && (
          <p>
            {page.displayName} on säädetty vapaapäiväksi lailla{" "}
            <a href={legalBasis.url} target="_blank" rel="noopener noreferrer">
              {legalBasis.act}
            </a>{" "}
            ({legalBasis.actName}).
          </p>
        )}

        {vappu && (
          <>
            <h2>Vappuaatto ja vappupäivä {page.year}</h2>
            <p>
              Vappuaatto on {vappu.eveWeekdayEssive} {fmtFullFi(vappu.eve)}.
              Vappupäivä on seuraavana päivänä, {page.weekdayEssive} {fmtFullFi(page.date)}.
              Vain vappupäivä on virallinen pyhäpäivä.
            </p>

            <h2>Vappu {page.year} ja työpäivät</h2>
            <p>{vappu.workdayExplanation}</p>
            <p>
              Laskenta kuvaa maanantain ja perjantain välistä työviikkoa, josta
              viralliset pyhäpäivät on poistettu. Se ei ratkaise työvuoroja tai
              mahdollisia korvauksia. Tarkista ne työpaikan käytännöistä ja
              sovellettavasta työehtosopimuksesta. Vertaa{" "}
              <Link to={`/tyopaivat-toukokuu-${page.year}`}>toukokuun {page.year} työpäiviä</Link>{" "}
              tai suunnittele oma vapaa <Link to="/lomasuunnittelija">lomasuunnittelijassa</Link>.
            </p>

            <h2>Vappu on suomalaisen työn päivä</h2>
            <p>
              Vappu on {vappu.flag.categoryLabel.toLowerCase()} nimellä{" "}
              {vappu.flag.altName}. Tämä nimitys löytyy{" "}
              <a href={vappu.flagSource} target="_blank" rel="noopener noreferrer">liputusasetuksen 2 §:stä</a>.
              Katso päivän tiedot <Link to={`/liputuspaivat-${page.year}#vappu`}>vuoden {page.year} liputuspäivistä</Link>.
              Liputuspäivän asema ei yksin määritä työpaikan työvuoroja.
            </p>

            <VappuBackground />

            <h2>Vappu lähivuosina</h2>
            <div className="table-wrap">
              <table className="data-table">
                <caption>Vappupäivän päivämäärä, viikonpäivä ja ISO-viikko</caption>
                <thead><tr><th scope="col">Vuosi</th><th scope="col">Päivämäärä</th><th scope="col">Viikonpäivä</th><th scope="col">ISO-viikko</th></tr></thead>
                <tbody>
                  {vappu.nearbyYears.map((item) => (
                    <tr key={item.year}>
                      <th scope="row">{item.year === page.year ? `Vappu ${item.year}` : <Link to={item.path}>Vappu {item.year}</Link>}</th>
                      <td>{fmtFullFi(item.date)}</td><td>{item.weekday}</td>
                      <td><Link to={`/viikko-${item.week}-${item.weekYear}`}>Viikko {item.week}</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {helatorstai && (
          <>
            <h2>Siltapäivä ja pitkä viikonloppu {page.year}</h2>
            <p>
              Helatorstai osuu aina torstaille ({fmtFullFi(page.date)}). Perjantai{" "}
              {fmtFullFi(helatorstai.bridgeDate)} on normaali arkipäivä, mutta ottamalla
              sen vapaaksi saat neljän päivän yhtenäisen loman torstaista sunnuntaihin.
            </p>
            <LeaveOptionsTable page={page} />

            <h2>Miksi helatorstai on eri päivänä joka vuosi?</h2>
            <p>
              Helatorstaita vietetään 40. pääsiäispäivänä eli tasan 39 päivää pääsiäissunnuntain
              jälkeen. Koska pääsiäinen määräytyy kevätpäiväntasauksen jälkeisen täysikuun mukaan,
              helatorstain päivämäärä vaihtelee vuosittain. Helatorstain jälkeen kymmenen päivää
              myöhemmin vietetään <Link to={`/pyhat-${page.year}/helluntaipaiva`}>helluntaipäivää</Link>.
            </p>
            <HelatorstaiHistory />

            <h2>Helatorstai lähivuosina</h2>
            <div className="table-wrap">
              <table className="data-table">
                <caption>Helatorstain päivämäärä, viikonpäivä ja ISO-viikko</caption>
                <thead><tr><th scope="col">Vuosi</th><th scope="col">Päivämäärä</th><th scope="col">Viikonpäivä</th><th scope="col">ISO-viikko</th></tr></thead>
                <tbody>
                  {helatorstai.nearbyYears.map((item) => (
                    <tr key={item.year}>
                      <th scope="row">{item.year === page.year ? `Helatorstai ${item.year}` : <Link to={item.path}>Helatorstai {item.year}</Link>}</th>
                      <td>{fmtFullFi(item.date)}</td><td>{item.weekday}</td>
                      <td><Link to={`/viikko-${item.week}-${item.weekYear}`}>Viikko {item.week}</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {juhannus && (
          <>
            <h2>Onko juhannusaatto vapaapäivä?</h2>
            <p>
              Juhannusaatto ei ole Suomessa lakisääteinen kirkollinen pyhäpäivä, mutta useimmissa
              työehtosopimuksissa se on sovittu koko päivän palkalliseksi vapaapäiväksi.
              Juhannuspäivä ({fmtFullFi(juhannus.jpDate)}) on virallinen pyhäpäivä.
              Katso lisätietoa myös <Link to={`/pyhat-${page.year}/juhannuspaiva`}>juhannuspäivän sivulta</Link>.
            </p>

            <h2>Juhannus {page.year} ja lomapäivät</h2>
            <p>
              Juhannusaatto voi osua 19.-25. kesäkuuta. {juhannusTiming(page)}{" "}
              Kun aatto on vapaa, juhannuksesta tulee kolmen päivän viikonloppu perjantaista sunnuntaihin.
            </p>
            <LeaveOptionsTable page={page} />
            <p>
              Seuraavan juhannuksen lähtölaskenta on sivulla{" "}
              <Link to="/kuinka-monta-paivaa-juhannukseen">kuinka monta päivää juhannukseen</Link>.
            </p>

            <h2>Juhannuksen liputus</h2>
            <p>
              Juhannuksena vietetään Suomen lipun päivää. Liputusasetuksen (383/1978, 4 §) mukaan
              juhannusliputus poikkeaa tavanomaisista liputusajoista: liputus alkaa juhannusaattona
              kello 18 ja päättyy juhannuspäivänä kello 21. Katso lisätiedot{" "}
              <Link to={`/liputuspaivat-${page.year}#suomen-lipun-paiva`}>vuoden {page.year} liputuspäivistä</Link>.
            </p>

            <h2>Juhannus lähivuosina</h2>
            <div className="table-wrap">
              <table className="data-table">
                <caption>Juhannusaaton ja juhannuspäivän ajankohdat lähivuosina</caption>
                <thead><tr><th scope="col">Vuosi</th><th scope="col">Juhannusaatto</th><th scope="col">Juhannuspäivä</th><th scope="col">ISO-viikko</th></tr></thead>
                <tbody>
                  {juhannus.nearbyYears.map((item) => {
                    const jpd = new Date(item.date);
                    jpd.setDate(jpd.getDate() + 1);
                    return (
                      <tr key={item.year}>
                        <th scope="row">{item.year === page.year ? `Juhannus ${item.year}` : <Link to={item.path}>Juhannus {item.year}</Link>}</th>
                        <td>{fmtFullFi(item.date)}</td>
                        <td>{fmtFullFi(jpd)}</td>
                        <td><Link to={`/viikko-${item.week}-${item.weekYear}`}>Viikko {item.week}</Link></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}

        <UpcomingCalendarPromo />

        <h2>Usein kysyttyä: {page.heading.toLowerCase()} {page.year}</h2>
        <div className="faq-list">
          {faqs.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>

        <p>
          Katso myös{" "}
          {landing && (
            <>
              <Link to={landing.path}>{landing.label}</Link>,{" "}
            </>
          )}
          {relatedHolidays(page).map((item) => (
            <Fragment key={item.path}>
              <Link to={item.path}>{item.label}</Link>,{" "}
            </Fragment>
          ))}
          <Link to={`/kalenteri-${page.year}`}>kalenteri {page.year}</Link>,{" "}
          <Link to={`/pyhapaivat-${page.year}`}>kaikki pyhäpäivät {page.year}</Link>,{" "}
          <Link to={`/liputuspaivat-${page.year}`}>liputuspäivät {page.year}</Link>,{" "}
          {pageConfidenceTier(page.year) === CONFIDENCE.CONFIRMED && (
            <>
              <Link to={`/koululomat-${page.year}`}>
                {page.year === 2027 ? "talviloma ja koululomat 2027" : `koululomat ${page.year}`}
              </Link>,{" "}
            </>
          )}
          <Link to={links.month.path}>{links.month.name}</Link>,{" "}
          <Link to={links.year.path}>{links.year.label}</Link>{" "}
          ja <Link to="/mika-on-viikkonumero">mikä on viikkonumero</Link>.
        </p>

        <div className="prevnext">
          {page.year > PRERENDER_MIN_YEAR && (
            <Link to={`/pyhat-${page.year - 1}/${page.slug}`}>
              <span className="lbl">Edellinen</span>{page.heading} {page.year - 1}
            </Link>
          )}
          {page.year < PRERENDER_MAX_YEAR && (
            <Link className="nx" to={`/pyhat-${page.year + 1}/${page.slug}`}>
              <span className="lbl">Seuraava</span>{page.heading} {page.year + 1}
            </Link>
          )}
        </div>
      </div>
    </section>
  );
};

export default NamedHoliday;
