import pageCss from "./calendarPage.css?raw";
import CompanyCalendarLink from "../components/CompanyCalendarLink";
import { Link } from "react-router-dom";
import { useTodayKey } from "../components/useToday";
import {
  isoWeek,
  isoYear,
  M_FULL,
  weeksInIsoYear,
  WD,
  PRERENDER_MIN_YEAR as YEAR_MIN,
  PRERENDER_MAX_YEAR as YEAR_MAX,
} from "../components/dateUtils";
import { getJuhlapaivat, getLiputuspaivat } from "../data/juhlapaivat";
import nimipaivat from "../data/nimipaivat.json";
import { hasNameDayPage, nameDaySlug } from "../data/nameDays";
import SEO from "../components/SEO";
import DailyCalendarArtwork from "../components/DailyCalendarArtwork";
import AdSlot from "../components/AdSlot";
import YearActions from "../components/YearActions";
import { calendarAnswer, calendarFaqs, calendarPdfPath, canonicalFor, calendarMeta, monthPdfPath } from "../data/seo";
import {
  downloadCalendarCsv,
  printableCalendarAnswer,
  printableCalendarFaqs,
} from "../data/printCalendarContent";
import { CONFIDENCE, pageConfidenceTier } from "../data/schoolHolidayPages";
import { bridgeDays, longWeekends } from "../data/longWeekends";

// Year horizon (YEAR_MIN/YEAR_MAX) is imported from dateUtils so the pills,
// cross-links, and every page's prev/next nav share one rolling source of truth.
// getDay()-indexed Finnish weekday initials (Su, Mo, Tu, We, Th, Fr, Sa).
const WD_INITIAL = ["S", "M", "T", "K", "T", "P", "L"];

function pad(n) {
  return n < 10 ? "0" + n : "" + n;
}

const CalendarYear = ({ year, half = null, print = false } = {}) => {
  const y = Number(year);
  const juhla = getJuhlapaivat(y);
  const liputus = getLiputuspaivat(y);
  const totalWeeks = weeksInIsoYear(y);
  const faqs = !half && !print ? calendarFaqs(y) : [];
  const printFaqs = print ? printableCalendarFaqs(y) : [];
  const breaks = !half && !print ? longWeekends(y) : [];
  const bridges = !half && !print ? bridgeDays(y) : [];

  // "Today" in Europe/Helsinki (see useToday.js): the build's day during
  // hydration, the live day right after. Highlight only applies in the
  // current year.
  const todayISO = useTodayKey();
  const currentYear = Number(todayISO.slice(0, 4));
  const isCurrentYear = y === currentYear;
  const todayParts = todayISO.split("-").map(Number);
  const helsinkiToday = new Date(
    todayParts[0],
    todayParts[1] - 1,
    todayParts[2],
  );
  const currentWeek = isoWeek(helsinkiToday);
  const currentWeekYear = isoYear(helsinkiToday);

  const monthStart = half === 2 ? 6 : 0;
  const monthEnd = half === 1 ? 6 : 12; // exclusive
  const months = [];
  for (let m = monthStart; m < monthEnd; m++) months.push(m);

  const todayNames = isCurrentYear
    ? (nimipaivat[todayISO.slice(5)] || []).filter(
        (n) => n && !/^[A-Z]{2,}-\d/.test(n),
      )
    : [];

  const years = [];
  for (let yy = YEAR_MIN; yy <= YEAR_MAX; yy++) years.push(yy);

  const halfLabel =
    half === 1 ? ", 1. vuosipuolisko" : half === 2 ? ", 2. vuosipuolisko" : "";
  // Unambiguous half-year slugs (was -1/-2, which read as "page 2" next to
  // /kalenteri-YYYY). alkuvuosi = Jan–Jun, loppuvuosi = Jul–Dec.
  const halfSlug = half === 1 ? "alkuvuosi" : half === 2 ? "loppuvuosi" : null;
  const canonicalPath = half
    ? `/kalenteri-${y}-${halfSlug}`
    : print
      ? `/tulostettava-kalenteri-${y}`
      : `/kalenteri-${y}`;

  const buildMonth = (m) => {
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const rows = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(y, m, d);
      const dow = date.getDay();
      const mmdd = `${pad(m + 1)}-${pad(d)}`;
      const holiday = juhla.get(mmdd);
      const flag = liputus.get(mmdd);
      const isMon = dow === 1;
      const isToday = `${y}-${mmdd}` === todayISO;
      const isCurrentWeek =
        isoWeek(date) === currentWeek && isoYear(date) === currentWeekYear;
      const startsCurrentWeekSegment = isCurrentWeek && (isMon || d === 1);
      const endsCurrentWeekSegment =
        isCurrentWeek && (dow === 0 || d === daysInMonth);
      const cls = ["cal-day"];
      if (dow === 0) cls.push("sun");
      if (dow === 6) cls.push("sat");
      if (holiday) cls.push("hol");
      if (isCurrentWeek) cls.push("current-week");
      if (startsCurrentWeekSegment) cls.push("current-week-start");
      if (endsCurrentWeekSegment) cls.push("current-week-end");
      if (isToday) cls.push("today");
      rows.push(
        <div
          key={d}
          className={cls.join(" ")}
          {...(isToday ? { "aria-current": "date" } : {})}
        >
          <span className="cal-wi">{WD_INITIAL[dow]}</span>
          <span className="cal-dn">{d}</span>
          {isMon &&
            (isoYear(date) >= YEAR_MIN && isoYear(date) <= YEAR_MAX ? (
              <Link
                className="cal-wk"
                to={`/viikko-${isoWeek(date)}-${isoYear(date)}`}
              >
                vk {isoWeek(date)}
              </Link>
            ) : (
              // Boundary week whose ISO year is past the horizon (e.g. Dec 2035
              // → week 1 2036): show the number, but don't link a 404.
              <span className="cal-wk">vk {isoWeek(date)}</span>
            ))}
          {isMon && isCurrentWeek && (
            <span className="cal-current-label" aria-label="Kuluva viikko">
              Nyt
            </span>
          )}
          {holiday && (
            <span className="cal-hol" title={holiday}>
              {holiday}
            </span>
          )}
          {flag && (
            <span
              className="cal-flag"
              title={flag.join(" / ")}
              role="img"
              aria-label={flag.join(" / ")}
            >
              🇫🇮
            </span>
          )}
        </div>,
      );
    }
    return (
      <div key={m} className="cal-month">
        <Link className="cal-month-h" to={`/kuukausi-${m + 1}-${y}`}>
          {M_FULL[m]} {y}
        </Link>
        <div className="cal-days">{rows}</div>
      </div>
    );
  };

  return (
    <section className={`app cal-page${print ? " cal-print" : ""}`}>
      <style dangerouslySetInnerHTML={{ __html: pageCss }} />
      <SEO {...calendarMeta(y, half, print)} canonical={canonicalFor(canonicalPath)} />

      <div className="breadcrumb">
        <Link to="/">Etusivu</Link> /{" "}
        {half || print ? (
          <>
            <Link to={`/kalenteri-${y}`}>Kalenteri {y}</Link> /{" "}
            {print
              ? `Tulostettava kalenteri ${y}`
              : `${half === 1 ? "1. vuosipuolisko" : "2. vuosipuolisko"} ${y}`}
          </>
        ) : (
          `Kalenteri ${y}`
        )}
      </div>

      <h1>
        {print
          ? `Tulostettava kalenteri ${y}`
          : half
            ? `Viikkokalenteri ${y}${halfLabel}`
            : `Kalenteri ${y}`}
      </h1>

      {!half && !print ? (
        <p className="lead">
          <strong>{calendarAnswer(y)}</strong>{" "}
          Kalenterin viikkonumerosta pääset avaamaan viikon päivät ja lisätiedot.
          {isCurrentYear
            ? " Kuluva viikko on rajattu vihreällä ja tämä päivä korostettu."
            : ""}
        </p>
      ) : (
        <p className={print ? "lead print-support" : "lead"}>
          {print
            ? <><strong>{printableCalendarAnswer(y)}</strong>{" "}</>
            : `Vuoden ${y} ${half === 1 ? "ensimmäinen" : "toinen"} vuosipuolisko sisältää kuusi kuukautta. `}
          {!print && <>Kalenteri noudattaa ISO 8601 -standardia: viikko alkaa maanantaista
          ja päättyy sunnuntaihin. Juhlapäivät ja viikkonumerot on merkitty.
          {isCurrentYear
            ? " Kuluva viikko on rajattu vihreällä ja tämä päivä korostettu."
            : ""}</>}
        </p>
      )}

      {/* The print page keeps its own download/print buttons up top, so it
          only gets the related links (below its button row). */}
      {!half && !print && isCurrentYear && <DailyCalendarArtwork />}
      {!print && <YearActions year={y} view="kalenteri" />}
      {!half && !print && y + 1 <= YEAR_MAX && (
        <p className="year-top-links noprint">
          Katso myös seuraava vuosi:{" "}
          <Link to={`/kalenteri-${y + 1}`}>Kalenteri {y + 1}</Link> ja{" "}
          <Link to={`/vuosi-${y + 1}`}>viikot {y + 1}</Link>.
        </p>
      )}
      {!half && y === 2027 && (
        <p className="year-top-links noprint">
          Siirtymä vuodesta 2026:{" "}
          <Link to="/kuukausi-12-2026">Joulukuu 2026</Link> ·{" "}
          <Link to="/kalenteri-2026-loppuvuosi">Kalenteri 2026 loppuvuosi</Link> ·{" "}
          <Link to="/joulu-2026">Joulu 2026</Link> ·{" "}
          <Link to="/koululomat-2027"><strong>Talviloma ja koululomat 2027</strong></Link>
        </p>
      )}

      {print && (
        <section className="print-support">
          <div className="panel">
            <div className="now-label">Tulostettava kalenteri lyhyesti</div>
            <ul>
              <li><strong>Muoto:</strong> yksi A4-vaakasivu.</li>
              <li><strong>Sisältö:</strong> 12 kuukautta ja {totalWeeks} ISO-viikkoa.</li>
              <li><strong>Merkinnät:</strong> Suomen juhla- ja liputuspäivät.</li>
              <li><strong>Tallennus:</strong> PDF tai Excel-yhteensopiva CSV.</li>
            </ul>
            {y === 2027 && (
              <p className="note-soft noprint" style={{ marginTop: "8px" }}>
                Katso myös edellisen vuoden loppu: <Link to="/kalenteri-2026-loppuvuosi">kalenteri 2026 loppuvuosi</Link>, <Link to="/kuukausi-12-2026">joulukuu 2026</Link> sekä <Link to="/koululomat-2027">talviloma ja koululomat 2027</Link>.
              </p>
            )}
          </div>
          <p className="print-actions">
            <button className="btn" onClick={() => window.print()}>
              Tulosta / tallenna PDF
            </button>
            {" "}
            <button className="btn" onClick={() => downloadCalendarCsv(y)}>
              Lataa Excel-CSV
            </button>
            {" "}
            <a className="btn" href={calendarPdfPath(y)} download>
              Lataa valmis PDF ({y})
            </a>
            {" "}
            <Link className="btn" to={"/kalenteri-" + y}>
              Avaa selattava kalenteri
            </Link>
          </p>
          <YearActions year={y} view="kalenteri" download={false} />
        </section>
      )}

      {!half && !print && (
        <div className="panel noprint">
          <div className="now-label">Kalenteri {y} lyhyesti</div>
          <ul className="clean">
            <li>Vuodessa {y} on {totalWeeks} ISO-viikkoa.</li>
            <li>Kalenterissa näkyvät kaikki 12 kuukautta ja viikkonumerot.</li>
            <li>Viikko alkaa maanantaina ja päättyy sunnuntaina.</li>
            <li>Suomen juhla- ja liputuspäivät on merkitty päivien yhteyteen.</li>
            <li>Kalenterin voi tulostaa tai tallentaa PDF-muodossa.</li>
          </ul>
        </div>
      )}

      <div className="pills">
        {years.map((yy) => (
          <Link
            key={yy}
            to={print ? (yy === y ? `/kalenteri-${yy}` : `/tulostettava-kalenteri-${yy}`) : `/kalenteri-${yy}`}
            className={`pill ${yy === y ? "active" : ""}`}
          >
            {yy}
          </Link>
        ))}
      </div>

      <div className="pills cal-halves">
        <Link to={`/kalenteri-${y}`} className={`pill ${!half ? "active" : ""}`}>
          Koko vuosi
        </Link>
        <Link
          to={`/kalenteri-${y}-alkuvuosi`}
          className={`pill ${half === 1 ? "active" : ""}`}
        >
          1. vuosipuolisko (tammi-kesäkuu)
        </Link>
        <Link
          to={`/kalenteri-${y}-loppuvuosi`}
          className={`pill ${half === 2 ? "active" : ""}`}
        >
          2. vuosipuolisko (heinä-joulukuu)
        </Link>
      </div>

      {!print && <AdSlot placement="calendar-before-preview" />}

      <div className={`cal-grid${half ? " cal-grid-half" : ""}`}>
        {months.map(buildMonth)}
      </div>

      {todayNames.length > 0 && (
        <p className="cal-nimi">
          Tänään on nimipäivä:{" "}
          <strong>
            {todayNames.map((name, index) => (
              <span key={name}>
                {index > 0 && ", "}
                {hasNameDayPage(name) ? (
                  <Link to={`/nimipaiva/${nameDaySlug(name)}`}>{name}</Link>
                ) : name}
              </span>
            ))}
          </strong>
        </p>
      )}

      {!print && <AdSlot placement="calendar-mid-1" />}

      <p className="noprint">
        <button className="btn" onClick={() => window.print()}>
          Tulosta / tallenna PDF
        </button>
        {" "}
        <a className="btn" href={calendarPdfPath(y)} download>
          {half ? `Lataa koko vuoden PDF (${y})` : `Lataa valmis PDF (${y})`}
        </a>
        {!half && (
          <>
            {" "}
            <button className="btn" onClick={() => downloadCalendarCsv(y)}>
              Lataa Excel-CSV
            </button>
          </>
        )}
      </p>

      {!half && !print && (
        <section className="prose noprint">
          <h2>Kalenteri {y} viikkonumeroilla: näin luet vuodenvaihteen</h2>
          <p>
            Kalenteri näyttää päivät kalenterivuoden mukaan, mutta viikkonumero
            kuuluu ISO-viikkovuoteen. Vuoden ensimmäinen päivä 1.1.{y} on viikolla{" "}
            {isoWeek(new Date(y, 0, 1))}/{isoYear(new Date(y, 0, 1))} ja viimeinen
            päivä 31.12.{y} viikolla {isoWeek(new Date(y, 11, 31))}/{isoYear(new Date(y, 11, 31))}.
            Viikon vuosi määräytyy sen torstain mukaan.
          </p>
          <p>
            <Link to={`/vuosi-${y}#parilliset-ja-parittomat-viikot`}>
              Parilliset ja parittomat viikot {y}
            </Link>{" "}
            löytyvät vuosiluettelosta. Valmiin PDF:n voit ladata yllä olevasta
            painikkeesta, ja Excel-CSV sisältää päivämäärät taulukkolaskentaa varten.
          </p>
          <h2>Miten kalenteria {y} käytetään?</h2>
          <ol>
            <li>Etsi kuukausi ja päivämäärä koko vuoden viikkonäkymästä.</li>
            <li>
              Avaa viikkonumerosta viikon tarkat päivämäärät, juhlapäivät ja
              saatavilla olevat varmennetut nimipäivät. Esimerkiksi{" "}
              <Link to={`/viikko-1-${y}`}>viikko 1/{y}</Link>.
            </li>
            <li>
              Katso kaikki <Link to={`/vuosi-${y}`}>vuoden {y} viikkonumerot</Link>{" "}
              luettelona tai avaa{" "}
              <Link to={`/tulostettava-kalenteri-${y}`}>
                tulostettava A4-kalenteri
              </Link>.
            </li>
            <li>Tulosta näkymä tai tallenna se PDF-tiedostoksi painikkeesta.</li>
          </ol>

          <h2>Usein kysytyt kysymykset kalenterista {y}</h2>
          {faqs.map((item, index) => (
            <details key={item.q} open={index === 0}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </section>
      )}

      {!half && !print && (
        <section className="prose noprint" aria-labelledby="pitkat-viikonloput">
          <h2 id="pitkat-viikonloput">Pitkät viikonloput {y}</h2>
          <p>
            Vuonna {y} on {breaks.length} jaksoa, jolloin vapaata on vähintään kolme päivää peräkkäin.
            Päivämäärät yhdistävät viikonloput ja Suomen kalenterin viralliset
            pyhäpäivät. Mukana ovat myös tämän kalenterin suunnittelutavassa
            vapaiksi lasketut aatot. Työpaikan työehtosopimus voi vaikuttaa
            vapaapäiviin.
          </p>
          {breaks.length > 0 ? (
            <ul>
              {breaks.map((run) => (
                <li key={`${run.start.toISOString()}-${run.end.toISOString()}`}>
                  <strong>
                    {run.start.getDate()}.{run.start.getMonth() + 1}.{run.start.getFullYear()} - {run.end.getDate()}.{run.end.getMonth() + 1}.{run.end.getFullYear()} ({run.days} päivää)
                  </strong>
                  {run.holidays.length > 0 && <>: {run.holidays.join(", ")}</>}
                  {run.weeks.length > 0 && (
                    <>. Viikot: {run.weeks.map((week, index) => (
                      <span key={`${week.year}-${week.week}`}>
                        {index > 0 ? ", " : ""}
                        <Link to={`/viikko-${week.week}-${week.year}`}>{week.week}/{week.year}</Link>
                      </span>
                    ))}</>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <p>Tälle vuodelle ei löytynyt vähintään kolmen päivän jaksoja.</p>
          )}
          {bridges.length > 0 && (
            <>
              <h3>Siltapäivät {y}</h3>
              <ul>
                {bridges.map((bridge) => {
                  const dayName = WD[bridge.date.getDay()].toLowerCase();
                  const dStr = `${bridge.date.getDate()}.${bridge.date.getMonth() + 1}.${bridge.date.getFullYear()}`;
                  const startStr = `${bridge.start.getDate()}.${bridge.start.getMonth() + 1}.${bridge.start.getFullYear()}`;
                  const endStr = `${bridge.end.getDate()}.${bridge.end.getMonth() + 1}.${bridge.end.getFullYear()}`;
                  return (
                    <li key={bridge.date.toISOString()}>
                      ota {dayName} {dStr} vapaaksi, niin vapaata on {bridge.freeDays} päivää ({startStr} - {endStr}).
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </section>
      )}

      {print && (
        <section className="prose print-support">
          <h2>Kalenteri PDF- ja Excel-muodossa</h2>
          <p>
            Tulostuspainike avaa selaimen tulostusikkunan, jossa kalenterin voi
            tulostaa tai tallentaa PDF-tiedostoksi. CSV-lataus sisältää vuoden
            päivämäärät, ISO-viikot sekä juhla- ja liputuspäivät Exceliä,
            Numbersia ja Google Sheetsia varten.
          </p>

          {/* Format picker. The half-year views and the per-month PDFs already
              exist but were reachable only from the full-year calendar page,
              so the people who search for a vuosipuolisko or a single month
              never saw them from here. Both are the same generated artifacts,
              linked visibly per the SEO constitution's PDF rule. */}
          <h2>Muut tulostusmuodot vuodelle {y}</h2>
          <ul className="clean">
            <li>
              <Link to={`/kalenteri-${y}-alkuvuosi`}>
                Vuosipuolisko 1: tammikuu, kesäkuu {y}
              </Link>{" "}
              ja{" "}
              <Link to={`/kalenteri-${y}-loppuvuosi`}>
                vuosipuolisko 2: heinäkuu, joulukuu {y}
              </Link>{" "}
              (kuusi kuukautta yhdellä A4-sivulla)
            </li>
            <li>
              Koko vuosi yhdellä sivulla:{" "}
              <a href={calendarPdfPath(y)} download>
                viikkokalenteri {y} A4-vaaka (PDF)
              </a>
            </li>
            <li>
              Kuukausi per sivu (12 PDF-tiedostoa):{" "}
              {M_FULL.map((name, index) => (
                <span key={name}>
                  {index > 0 ? ", " : ""}
                  <a href={monthPdfPath(index + 1, y)} download>
                    {name.toLowerCase()}
                  </a>
                </span>
              ))}
            </li>
          </ul>
          <h2>Usein kysytyt kysymykset</h2>
          {printFaqs.map((item, index) => (
            <details key={item.q} open={index === 0}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </section>
      )}

      {!print && <AdSlot placement="calendar-tail" />}

      <div className="cal-seealso">
        <h2 id="mh">Katso myös</h2>
        <ul className="clean">
          <li>
            <Link to={`/vuosi-${y}`}>Kaikki viikot vuonna {y}</Link>
          </li>
          <li>
            <Link to={`/pyhapaivat-${y}`}>Pyhäpäivät ja liputuspäivät {y}</Link>
          </li>
          <li>
            <Link to={`/tyopaivat-${y}`}>Työpäivät ja arkipäivät {y}</Link>
          </li>
          <li>
            <Link to="/vuosilomalaskuri">Laske lomapäivien kuluminen vuosilomalaskurilla</Link>
          </li>
          {/* STEP 6: link only to a CONFIRMED school-holiday page — never a
              hardcoded year check, so this can't drift out of sync with the
              actual confidence tier. */}
          {pageConfidenceTier(y) === CONFIDENCE.CONFIRMED && (
            <li>
              <Link to={`/koululomat-${y}`}>Koululomat {y} alueittain</Link>
            </li>
          )}
          {y === 2027 && (
            <>
              <li>
                <Link to="/kalenteri-2026-loppuvuosi">Loppuvuoden 2026 kalenteri</Link>
              </li>
              <li>
                <Link to="/kuukausi-12-2026">Joulukuu 2026 viikot</Link>
              </li>
            </>
          )}
          <li>
            <Link to={`/tulosta-${y}`}>Tulostettava viikkolista {y}</Link>
          </li>
          <li>
            <CompanyCalendarLink source={print ? "tulostettava-kalenteri" : "kalenteri"}>
              Tee yrityksellesi oma kalenteri logolla
            </CompanyCalendarLink>
          </li>
          <li><Link to="/projektiaikataulu">Projektiaikataulu ja lataukset</Link> · <Link to="/sprinttisuunnittelija">Sprinttisuunnittelija</Link></li>
          {!print && (
            <li>
              <Link to={`/tulostettava-kalenteri-${y}`}>
                Tulostettava kalenteri A4 ({y})
              </Link>
            </li>
          )}
          {y - 1 >= YEAR_MIN && (
            <li>
              <Link to={`/kalenteri-${y - 1}`}>Vuoden {y - 1} kalenteri</Link>
            </li>
          )}
          {y + 1 <= YEAR_MAX && (
            <li>
              <Link to={`/kalenteri-${y + 1}`}>Vuoden {y + 1} kalenteri</Link>
            </li>
          )}
          {!half && (
            <li>
              <Link to={`/kalenteri-${y}-alkuvuosi`}>1. vuosipuolisko</Link> ·{" "}
              <Link to={`/kalenteri-${y}-loppuvuosi`}>2. vuosipuolisko</Link>
            </li>
          )}
        </ul>
      </div>
    </section>
  );
};

export default CalendarYear;
