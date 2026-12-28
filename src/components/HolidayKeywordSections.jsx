import { Link } from "react-router-dom";
import { fmtDayRangeFi, fmtFullFi } from "./dateUtils";
import { useToday } from "./useToday";
import { countdownSentence } from "../data/eventTemplate";
import {
  ALMANAC_SOURCE,
  easterDays,
  holidayCountdown,
  leaveOptions,
  upcomingYears,
} from "../data/holidayPages";

// The parts of a holiday page that answer the "<juhla> <vuosi>" query beyond
// its date: how many days are left, how leave stretches the break and when the
// day falls in the coming years. Every figure comes from holidayPages.js.

export function HolidayCountdown({ page }) {
  const today = useToday();
  const countdown = holidayCountdown(page);
  const sentence = countdown && countdownSentence({ ...countdown, today });
  return sentence ? <p>{sentence}</p> : null;
}

export function EasterDaysTable({ page }) {
  return (
    <div className="table-wrap">
      <table className="data-table">
        <caption>Pääsiäisajan päivät {page.year}, viikko ja vapaapäivä</caption>
        <thead>
          <tr>
            <th scope="col">Päivä</th>
            <th scope="col">Päivämäärä</th>
            <th scope="col">Viikko</th>
            <th scope="col">Vapaapäivä</th>
          </tr>
        </thead>
        <tbody>
          {easterDays(page.year).map((day) => (
            <tr key={day.name}>
              <th scope="row">
                {day.path && day.path !== page.path ? <Link to={day.path}>{day.name}</Link> : day.name}
              </th>
              <td>{day.weekday.toLowerCase()} {fmtFullFi(day.date)}</td>
              <td><Link to={`/viikko-${day.week}-${day.weekYear}`}>viikko {day.week}</Link></td>
              <td>{day.dayOff}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LeaveOptionsTable({ page }) {
  const options = leaveOptions(page);
  if (options.length === 0) return null;
  return (
    <>
      <div className="table-wrap">
        <table className="data-table">
          <caption>Lomapäivät ja yhtenäinen vapaa, maanantaista perjantaihin tehtävä työ</caption>
          <thead>
            <tr>
              <th scope="col">Vapaa</th>
              <th scope="col">Lomapäiviä</th>
              <th scope="col">Vapaata yhteensä</th>
            </tr>
          </thead>
          <tbody>
            {options.map((option) => (
              <tr key={option.start.getTime() + option.days}>
                <th scope="row">{fmtDayRangeFi(option.start, option.end)}{option.end.getFullYear()}</th>
                <td>{option.leave}</td>
                <td>{option.days} päivää</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Vuosilomalain mukaan myös tavallinen lauantai voi kuluttaa lomapäivän. Tarkista oma
        tilanteesi <Link to="/vuosilomalaskuri">vuosilomalaskurilla</Link> ja työehtosopimuksesta.
      </p>
    </>
  );
}

export function UpcomingYearsTable({ page }) {
  const easter = page.slug === "paasiaispaiva";
  return (
    <>
      <h2>{page.heading} tulevina vuosina</h2>
      <div className="table-wrap">
        <table className="data-table">
          <caption>
            {easter ? "Pitkäperjantai ja pääsiäispäivä vuosittain" : `${page.genitive} viikonpäivä vuosittain`}
          </caption>
          <thead>
            <tr>
              <th scope="col">Vuosi</th>
              {easter && <th scope="col">Pitkäperjantai</th>}
              <th scope="col">{page.displayName}</th>
              <th scope="col">Viikonpäivä</th>
              <th scope="col">Viikko</th>
            </tr>
          </thead>
          <tbody>
            {upcomingYears(page).map((item) => (
              <tr key={item.year}>
                <th scope="row">
                  {item.year === page.year
                    ? `${page.heading} ${item.year}`
                    : <Link to={item.path}>{page.heading} {item.year}</Link>}
                </th>
                {easter && <td>{fmtFullFi(item.goodFriday)}</td>}
                <td>{fmtFullFi(item.date)}</td>
                <td>{item.weekday}</td>
                <td><Link to={`/viikko-${item.week}-${item.weekYear}`}>viikko {item.week}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

export function VappuBackground() {
  return (
    <>
      <h2>Miksi vappua vietetään?</h2>
      <p>
        Vappu oli alun perin abbedissa Valburgin muistopäivä, jolloin Suomessa juhlittiin kevään
        tuloa. Myöhemmin siitä tuli ylioppilaiden ja työläisten juhla. Juhlinta alkaa usein jo
        vappuaattona. Lähde:{" "}
        <a href={ALMANAC_SOURCE} target="_blank" rel="noopener noreferrer">Yliopiston almanakkatoimisto</a>.
      </p>
    </>
  );
}

export function HelatorstaiHistory() {
  return (
    <p>
      Helatorstaita vietetään Jeesuksen taivaaseenastumisen muistoksi. Vuosina 1973-1991 päivää
      vietettiin Suomessa viisi päivää aikaisemmin, lauantaina. Perinteiselle paikalleen
      torstaille se palasi vuonna 1992. Lähde:{" "}
      <a href={ALMANAC_SOURCE} target="_blank" rel="noopener noreferrer">Yliopiston almanakkatoimisto</a>.
    </p>
  );
}
