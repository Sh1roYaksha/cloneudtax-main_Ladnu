import Icon from "@/components/icon/icon";
import municipality, { getMunicipalityUrl } from "@/config/municipality";

export default function FrequentlyAskedQuestions() {
  const portalLink = (
    <a href={getMunicipalityUrl()} target="_blank" rel="noreferrer">
      {municipality.portalUrl}
    </a>
  );

  const questions = [
    [
      "How do I search for my property?",
      <>
        Use Property search to look up a record by house number, address, mobile
        number, ward, colony, category or Property UID. You can also open the
        GIS map, tap a property marker and go to its record from there.
      </>,
    ],
    [
      "How do I pay urban development tax online?",
      <>
        Open the {municipality.shortName} citizen portal at {portalLink}, search
        for your property, review the taxable area and amount due, then follow
        the payment steps shown on the property record.
      </>,
    ],
    [
      "How can I correct property information?",
      <>
        Keep your identity and ownership documents ready, sign in on the portal,
        review the property details, edit the required information, upload
        supporting evidence and submit the correction request after checking
        the final summary.
      </>,
    ],
    [
      "How can I check my objection status?",
      <>
        After submitting an objection, use the objection number you were given
        to track its status from Property search.
      </>,
    ],
    [
      "How do I get a No Dues Certificate?",
      <>
        Search for your property, open its record, choose the No Dues
        Certificate option and sign in or register when asked. The certificate
        is available once all current dues are cleared.
      </>,
    ],
  ];

  return (
    <section aria-labelledby="faq-title">
      <h2 className="home-section-title" id="faq-title">
        Common questions
      </h2>
      <div className="faq">
        {questions.map(([question, answer]) => (
          <details key={question}>
            <summary>
              {question}
              <Icon name="chevron-down" size={18} />
            </summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
