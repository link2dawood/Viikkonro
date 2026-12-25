import { useToday } from "../components/useToday";
import SEO from "../components/SEO";
import DailyCalendarArtwork from "../components/DailyCalendarArtwork";
import { canonicalFor, homeMeta } from "../data/seo";
import Weekcounter from "../components/Weekcounter";
import WeeklySearch from "../components/WeeklySearch";
import FAQ from "../components/FAQ";
import WeeksOfMonth from "../components/WeeksOfMonth";
import YearsWeek from "../components/YearsWeek";
import QuickLinks from "../components/QuickLinks";
import Information from "../components/Information";
import SisterSites from "../components/SisterSites";
import AppsPromo from "../components/AppsPromo";
import SeasonYear from "../components/SeasonYear";
import UpcomingEvents from "../components/UpcomingEvents";
import WeekParity from "../components/WeekParity";
import ToolDirectory from "../components/ToolDirectory";
import AdSlot from "../components/AdSlot";

const Home = () => {
  // Computed directly in the render body (not an effect) so it's correct
  // during SSR/prerendering too — an effect-based computation (like
  // Weekcounter's) would render as build-time-empty state on the server.
  const meta = homeMeta(useToday());
  return (
    <>
      <SEO
        title={meta.title}
        description={meta.description}
        canonical={canonicalFor("/")}
        lang="fi"
      />
      <div className="app">
        <Weekcounter lead={meta.lead} />
        <DailyCalendarArtwork />
        <SeasonYear />
        <UpcomingEvents />
        <WeekParity />
        {/* First of four slots. It sits after the live week answer and the
            parity answer, not above them: the week number is what the page
            exists to answer and what it ranks for, so it stays first on
            screen. The other three follow the search tool, the browse lists
            and the tool directory, so a content block separates each pair. */}
        <AdSlot placement="home-after-answer" />
        <WeeklySearch />
        <AdSlot placement="home-after-search" />
        <WeeksOfMonth />
        <YearsWeek />
        <AdSlot placement="home-after-browse" />
        <Information />
        {/* Sister-language week-number sites. Placed straight after the
            ISO 8601 explainer, which is where the page already talks about
            how other countries number their weeks. */}
        <SisterSites />
        <AppsPromo />
        <QuickLinks />
        <ToolDirectory />
        <AdSlot placement="home-before-faq" />
        <FAQ />
      </div>
    </>
  );
};

export default Home;
