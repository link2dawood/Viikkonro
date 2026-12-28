import { Link } from "react-router-dom";
import {
  PRERENDER_MIN_YEAR as YEAR_MIN,
  PRERENDER_MAX_YEAR as YEAR_MAX,
  fmtFullFi,
  isoWeek,
  isoYear,
} from "../components/dateUtils";
import SEO from "../components/SEO";
import QuickFacts from "../components/QuickFacts";
import EventTemplate from "../components/EventTemplate";
import { canonicalFor } from "../data/seo";
import {
  ALMANAC_URL,
  FACTS_CHECKED,
  TRADITIONS,
  calendarFacts,
  observanceFaqs,
  observanceHighlights,
  observanceDayOff,
  observanceMeta,
  observancePage,
  observancePath,
  siblingObservances,
  upcomingYears,
} from "../data/observanceDays";
import { CONFIDENCE, pageConfidenceTier } from "../data/schoolHolidayPages";
import UpcomingCalendarPromo from "../components/UpcomingCalendarPromo";
import NotFound from "./NotFound";

const lowerFirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const upperFirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// One observance day for one year (/isanpaiva-2026, /laskiainen-2027, ...):
// the date and week, how the date is set, flag-day status, a fact unique to
// that day and year, and the same day in the coming years.
const ObservanceDay = ({ slug, year }) => {
  const page = observancePage(slug, year);
  if (!page) return <NotFound />;
  const y = page.year;
  const lower = lowerFirst(page.name);
  const day = page.dayLabel ?? page.name;
  const isAdventti = page.slug === "adventti";
  const faqs = observanceFaqs(page);
  const highlights = observanceHighlights(page);
  const upcoming = upcomingYears(slug, y);
  const allDays = [{ label: day, date: page.date }, ...page.extras];
  const nextYear = y + 1 <= YEAR_MAX ? y + 1 : null;
  // Shared event template inputs: the answer sentence this page already led
  // with, the day it counts down to, and the day-off verdict from the same
  // flag-day sentence the FAQ answers with.
  const answer = isAdventti ? (
    <>
      Vuonna {y} adventtisunnuntait ovat 1. adventti {fmtFullFi(page.date)} (viikko {page.week}), 2. adventti {fmtFullFi(page.extras[0].date)} (viikko {isoWeek(page.extras[0].date)}), 3. adventti {fmtFullFi(page.extras[1].date)} (viikko {isoWeek(page.extras[1].date)}) ja 4. adventti {fmtFullFi(page.extras[2].date)} (viikko {isoWeek(page.extras[2].date)}).
    </>
  ) : (
    <>
      {day} {y} on {page.weekdayEssive} {fmtFullFi(page.date)} ja kuuluu viikkoon {page.week}.
    </>
  );
  const answerTail = isAdventti
    ? "Ensimmäinen adventti aloittaa kirkkovuoden ja joulun odotuksen."
    : page.extras.length === 1
      ? `${page.extras[0].label} on ${fmtFullFi(page.extras[0].date)}.`
      : null;

  return (
    <section className="app">
      <SEO {...observanceMeta(slug, y)} canonical={canonicalFor(page.path)} />
      <div className="breadcrumb">
        <Link to="/">Etusivu</Link> /{" "}
        <Link to={`/vuosi-${y}`}>Viikot {y}</Link> / {isAdventti ? `Adventti ${y}` : `${page.name} ${y}`}
      </div>

      <h1>
        {isAdventti ? `Adventti ${y}: adventtisunnuntait ja viikot` : `${page.name} ${y}`}
      </h1>

      <EventTemplate
        path={page.path}
        answer={answer}
        answerTail={answerTail}
        target={page.date}
        nameCap={day}
        illative={page.illative}
        dayOff={observanceDayOff(page)}
        nextYear={
          nextYear
            ? { to: observancePath(slug, nextYear), label: `${page.name} ${nextYear}` }
            : null
        }
        calendar={{ to: `/kalenteri-${y}`, label: `Katso kalenteri ${y}` }}
      />

      <QuickFacts
        title={isAdventti ? `Adventti ${y} lyhyesti` : `${page.name} ${y} lyhyesti`}
        facts={[
          { label: isAdventti ? "1. adventti" : "Päivämäärä", value: fmtFullFi(page.date) },
          ...(isAdventti
            ? [
                {
                  label: "2. adventti",
                  value: `${fmtFullFi(page.extras[0].date)} (viikko ${isoWeek(page.extras[0].date)})`,
                },
                {
                  label: "3. adventti",
                  value: `${fmtFullFi(page.extras[1].date)} (viikko ${isoWeek(page.extras[1].date)})`,
                },
                {
                  label: "4. adventti",
                  value: `${fmtFullFi(page.extras[2].date)} (viikko ${isoWeek(page.extras[2].date)})`,
                },
              ]
            : [
                { label: "Viikonpäivä", value: page.weekday },
                {
                  label: "Viikkonumero",
                  value: <Link to={page.weekPath}>viikko {page.week}</Link>,
                },
                {
                  label: "Kuukausi",
                  value: <Link to={page.monthPath}>{page.monthLabel}</Link>,
                },
              ]),
          {
            label: "Liputuspäivä",
            value: isAdventti && y === 2026 ? "6.12. (itsenäisyyspäivä)" : (page.isFlagDay ? "Kyllä, virallinen" : "Ei"),
          },
        ]}
      />

      <section className="prose">
        <h2>
          Milloin {lower} on vuonna {y}?
        </h2>
        <p>
          {day} on {page.weekdayEssive} {fmtFullFi(page.date)}. {page.rule}
        </p>

        {page.extrasHeading && (
          <>
            <h2>
              {page.extrasHeading} {y}
            </h2>
            <ul>
              {allDays.map((d) => (
                <li key={d.label}>
                  <strong>{d.label}:</strong> {fmtFullFi(d.date)} (
                  <Link to={`/viikko-${isoWeek(d.date)}-${isoYear(d.date)}`}>
                    viikko {isoWeek(d.date)}
                  </Link>
                  )
                </li>
              ))}
            </ul>
          </>
        )}

        <h2>Hyvä tietää</h2>
        {highlights.map((h) => (
          <p key={h.text}>
            {h.text} Katso myös <Link to={h.link.to}>{lowerFirst(h.link.label)}</Link>.
          </p>
        ))}

        <h2>
          Onko {lower} liputuspäivä?
        </h2>
        <p>
          {page.flagDay} {page.flagTimes ? `${page.flagTimes} ` : ""}Kaikki vuoden liputuspäivät löydät sivulta{" "}
          <Link to={`/liputuspaivat-${y}`}>liputuspäivät {y}</Link> ja viralliset
          vapaapäivät sivulta <Link to={`/pyhapaivat-${y}`}>pyhäpäivät {y}</Link>.
        </p>

        <h2>
          {page.name} kalenterissa
        </h2>
        {calendarFacts(page).map((fact) => (
          <p key={fact}>{fact}</p>
        ))}

        <h2>Taustaa</h2>
        <p>{page.history}</p>

        <h2>
          {upperFirst(page.genitive)} perinteet
        </h2>
        <p>{TRADITIONS[slug]}</p>

        <h2>
          {page.name} tulevina vuosina
        </h2>
      </section>

      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Vuosi</th>
              <th scope="col">Päivämäärä</th>
              <th scope="col">Viikonpäivä</th>
              <th scope="col">Viikko</th>
            </tr>
          </thead>
          <tbody>
            {upcoming.map((u) => (
              <tr key={u.year}>
                <th scope="row">
                  {u.year === y ? (
                    u.year
                  ) : (
                    <Link to={u.path}>
                      {page.name} {u.year}
                    </Link>
                  )}
                </th>
                <td>{fmtFullFi(u.date)}</td>
                <td>{u.weekday}</td>
                <td>
                  <Link to={u.weekPath}>viikko {u.week}</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="note-soft">
        Päivämäärät on laskettu almanakan sääntöjen mukaan. Lähde:{" "}
        <a href={ALMANAC_URL} target="_blank" rel="noopener noreferrer">
          Helsingin yliopiston almanakkatoimisto
        </a>{" "}
        (tarkistettu {FACTS_CHECKED}).
      </p>

      <UpcomingCalendarPromo />

      <section className="prose">
        <h2>Usein kysytyt kysymykset</h2>
        {faqs.map((item, index) => (
          <details key={item.q} open={index === 0}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </section>

      <p className="hub-links">
        Muut juhlapäivät {y}:{" "}
        {siblingObservances(slug, y).map((s, i, arr) => (
          <span key={s.to}>
            <Link to={s.to}>{s.label}</Link>
            {i < arr.length - 1 ? ", " : "."}
          </span>
        ))}{" "}
        Katso myös <Link to={`/kalenteri-${y}`}>kalenteri {y}</Link>,{" "}
        {nextYear && (
          <>
            <Link to={`/kalenteri-${nextYear}`}>kalenteri {nextYear}</Link>,{" "}
          </>
        )}
        {pageConfidenceTier(y) === CONFIDENCE.CONFIRMED && (
          <>
            <Link to={`/koululomat-${y}`}>
              {y === 2027 ? "talviloma ja koululomat 2027" : `koululomat ${y}`}
            </Link>{" "}
            ja{" "}
          </>
        )}
        <Link to={`/vuosi-${y}`}>vuoden {y} viikkonumerot</Link>.
      </p>

      <div className="prevnext">
        {y - 1 >= YEAR_MIN && (
          <Link to={observancePath(slug, y - 1)}>
            <span className="lbl">Edellinen</span>
            {page.name} {y - 1}
          </Link>
        )}
        {y + 1 <= YEAR_MAX && (
          <Link className="nx" to={observancePath(slug, y + 1)}>
            <span className="lbl">Seuraava</span>
            {page.name} {y + 1}
          </Link>
        )}
      </div>
    </section>
  );
};

export default ObservanceDay;
