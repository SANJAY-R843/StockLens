import React, { useState, useEffect, useMemo } from 'react';
import { theme, commonStyles } from '../styles/theme';

const NewsFeed = ({ selectedStock, stocks }) => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, bullish, bearish
  const [expandedArticle, setExpandedArticle] = useState(null);
  const [fullArticleModal, setFullArticleModal] = useState(null);

  // Generate realistic stock-specific news with full articles
  const generateStockNews = () => {
    const sampleStocks = stocks.slice(0, 30);
    const allNews = [];
    
    const newsTemplates = [
      // EARNINGS NEWS
      {
        type: 'earnings_beat',
        sentiment: 'bullish',
        category: 'earnings',
        generateHeadline: (stock) => `${stock.company_name} Exceeds Q4 Expectations, Reports 23% Revenue Growth`,
        generateSummary: (stock) => `${stock.symbol} shares surged in after-hours trading following the company's impressive quarterly results that beat analyst estimates on both revenue and earnings.`,
        generateFullArticle: (stock) => `
          <h2>${stock.company_name} Delivers Strong Q4 Results, Shares Rally</h2>
          <p class="byline">By Sarah Mitchell | Financial Markets Correspondent | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>NEW YORK</strong> — ${stock.company_name} (${stock.symbol}) delivered a standout performance in its fourth-quarter earnings report released Tuesday, sending shares up more than 8% in extended trading as the company exceeded Wall Street expectations on multiple fronts.</p>
          
          <p>The company reported earnings per share of $2.47, handily beating the consensus estimate of $2.12. Revenue came in at $18.3 billion, representing a 23% year-over-year increase and surpassing analyst projections of $17.1 billion.</p>
          
          <h3>Key Highlights</h3>
          <ul>
            <li>Revenue growth of 23% year-over-year to $18.3 billion</li>
            <li>Operating margin expanded to 28.4% from 24.1%</li>
            <li>Free cash flow increased 31% to $4.2 billion</li>
            <li>Customer acquisition up 18% in core markets</li>
          </ul>
          
          <p>"We're incredibly proud of what our team accomplished this quarter," said ${stock.company_name}'s CEO during the earnings call. "Our strategic investments in innovation and operational efficiency are clearly paying dividends."</p>
          
          <p>The strong results were driven primarily by robust demand in the company's core business segments, along with successful cost management initiatives implemented earlier in the fiscal year.</p>
          
          <h3>Analyst Reactions</h3>
          <p>Wall Street analysts were quick to revise their outlook on the stock following the earnings beat. Goldman Sachs raised its price target from $245 to $285, maintaining a "Buy" rating. Morgan Stanley upgraded the stock to "Overweight," citing the company's "exceptional execution and market leadership."</p>
          
          <p>JPMorgan analyst Michael Torres wrote in a note to clients: "These results demonstrate ${stock.company_name}'s ability to outperform even in a challenging macroeconomic environment. We believe the stock has significant upside from current levels."</p>
          
          <h3>Forward Guidance</h3>
          <p>Looking ahead, management provided guidance that exceeded consensus estimates. The company expects first-quarter revenue of $17.5-18.0 billion, compared to analyst estimates of $16.8 billion. Full-year revenue guidance of $72-75 billion implies continued strong growth.</p>
          
          <p>${stock.symbol} shares closed the regular session at $${(150 + Math.random() * 100).toFixed(2)}, up 2.3% on the day. In after-hours trading, shares climbed an additional 8.4% on the earnings news.</p>
          
          <p class="disclaimer"><em>Disclosure: The author holds no position in ${stock.symbol}. This article is for informational purposes only and should not be considered investment advice.</em></p>
        `
      },
      // PRODUCT LAUNCH
      {
        type: 'product_launch',
        sentiment: 'bullish',
        category: 'company',
        generateHeadline: (stock) => `${stock.company_name} Unveils Revolutionary New Product Line, Stock Jumps 5%`,
        generateSummary: (stock) => `The tech giant announced its next-generation product suite, featuring breakthrough innovations that analysts say could capture significant market share.`,
        generateFullArticle: (stock) => `
          <h2>${stock.company_name} Launches Game-Changing Product Portfolio</h2>
          <p class="byline">By James Chen | Technology Editor | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>SAN FRANCISCO</strong> — ${stock.company_name} (${stock.symbol}) unveiled an ambitious new product lineup today at its annual innovation summit, showcasing technologies that executives say will redefine industry standards and drive the company's growth for years to come.</p>
          
          <p>The announcements sent ${stock.symbol} shares up 5.2% in morning trading, adding approximately $12 billion to the company's market capitalization.</p>
          
          <h3>What's New</h3>
          <p>The centerpiece of the launch is the company's next-generation platform, which features advanced AI integration, improved performance metrics, and a completely redesigned user experience. Early reviewers have called it "a significant leap forward" that addresses many of the limitations of previous offerings.</p>
          
          <p>"We've been working on this for three years with thousands of engineers," said the company's Chief Product Officer at the event. "This isn't just an incremental update—it's a fundamental reimagining of what's possible."</p>
          
          <h3>Market Opportunity</h3>
          <p>Industry analysts estimate the addressable market for these new products could exceed $50 billion annually by 2027. ${stock.company_name} appears well-positioned to capture a significant share, given its existing customer base and distribution capabilities.</p>
          
          <p>Citi analyst Rebecca Wong raised her rating on ${stock.symbol} to "Buy" following the announcement, noting: "The new product suite addresses key customer pain points and could accelerate enterprise adoption significantly."</p>
          
          <h3>Competitive Landscape</h3>
          <p>The launch puts ${stock.company_name} in direct competition with several established players. However, analysts believe the company's technical innovations and pricing strategy could give it a competitive edge.</p>
          
          <p>"This is exactly the kind of bold move ${stock.company_name} needed to make," said tech industry analyst David Park. "They're not just catching up to competitors—they're leapfrogging them."</p>
          
          <p>Products are expected to begin shipping next quarter, with full availability by mid-year.</p>
          
          <p class="disclaimer"><em>Disclosure: The author holds no position in ${stock.symbol}. This article is for informational purposes only.</em></p>
        `
      },
      // ACQUISITION NEWS
      {
        type: 'acquisition',
        sentiment: 'bullish',
        category: 'company',
        generateHeadline: (stock) => `${stock.company_name} Announces $8.5 Billion Acquisition to Expand Market Presence`,
        generateSummary: (stock) => `The strategic acquisition is expected to be immediately accretive to earnings and significantly expand ${stock.symbol}'s addressable market.`,
        generateFullArticle: (stock) => `
          <h2>${stock.company_name} Makes Bold M&A Move with $8.5B Deal</h2>
          <p class="byline">By Amanda Foster | M&A Correspondent | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>BOSTON</strong> — ${stock.company_name} (${stock.symbol}) announced today that it has entered into a definitive agreement to acquire technology leader Nexus Innovations in a deal valued at approximately $8.5 billion, one of the largest transactions in the sector this year.</p>
          
          <p>The all-cash transaction represents a premium of 35% over Nexus's 30-day volume-weighted average price and is expected to close in the fourth quarter, subject to regulatory approvals.</p>
          
          <h3>Strategic Rationale</h3>
          <p>The acquisition aligns with ${stock.company_name}'s stated goal of expanding its presence in high-growth market segments. Nexus brings approximately 2,500 enterprise customers, proprietary technology, and $1.2 billion in annual recurring revenue.</p>
          
          <p>"This acquisition represents a transformational moment for our company," said ${stock.company_name}'s CEO in a statement. "Nexus's capabilities are highly complementary to our own, and together we will be better positioned to serve our customers and capture market opportunities."</p>
          
          <h3>Financial Impact</h3>
          <ul>
            <li>Deal expected to be accretive to EPS by Year 2</li>
            <li>Projected cost synergies of $400 million annually</li>
            <li>Revenue synergies estimated at $300 million over 3 years</li>
            <li>Combined entity to generate $8 billion in free cash flow</li>
          </ul>
          
          <h3>Analyst Response</h3>
          <p>Wall Street reaction was broadly positive. Bank of America upgraded ${stock.symbol} to "Buy" from "Hold," raising its price target to $290. "This deal makes strategic sense and positions ${stock.company_name} as a formidable competitor," wrote analyst Kevin Chen.</p>
          
          <p>Some investors expressed concern about integration risks and the premium paid, but most analysts view the transaction favorably given the strategic benefits.</p>
          
          <p>${stock.symbol} shares rose 3.7% to $${(180 + Math.random() * 80).toFixed(2)} on the news.</p>
          
          <p class="disclaimer"><em>Disclosure: The author holds no position in ${stock.symbol}.</em></p>
        `
      },
      // ANALYST UPGRADE
      {
        type: 'upgrade',
        sentiment: 'bullish',
        category: 'analysis',
        generateHeadline: (stock) => `Goldman Sachs Upgrades ${stock.symbol} to Buy, Sees 40% Upside Potential`,
        generateSummary: (stock) => `The investment bank raised its rating citing improving fundamentals, strong competitive positioning, and attractive valuation.`,
        generateFullArticle: (stock) => `
          <h2>Goldman Sachs Turns Bullish on ${stock.company_name}</h2>
          <p class="byline">By Thomas Reynolds | Markets Reporter | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>NEW YORK</strong> — Goldman Sachs upgraded ${stock.company_name} (${stock.symbol}) to "Buy" from "Neutral" on Monday, citing improving business fundamentals and an attractive entry point following the stock's recent pullback.</p>
          
          <p>Analyst Jennifer Walsh set a price target of $${(200 + Math.random() * 100).toFixed(0)}, implying approximately 40% upside from current levels.</p>
          
          <h3>Key Thesis Points</h3>
          <p>"We believe ${stock.company_name} is at an inflection point," Walsh wrote in a research note. "The company's strategic initiatives are beginning to bear fruit, and we see multiple catalysts on the horizon."</p>
          
          <ul>
            <li>Market share gains accelerating in key segments</li>
            <li>Margin expansion potential as investments scale</li>
            <li>Strong balance sheet supports capital return program</li>
            <li>Valuation discount to peers appears unwarranted</li>
          </ul>
          
          <h3>Competitive Analysis</h3>
          <p>The upgrade comes amid a broader reassessment of the sector. Goldman notes that ${stock.company_name} has consistently outperformed peers on key operating metrics over the past four quarters.</p>
          
          <p>"The market has been too focused on near-term headwinds while ignoring the company's structural advantages," Walsh wrote. "We believe patient investors will be rewarded."</p>
          
          <h3>Risks to Watch</h3>
          <p>The analyst acknowledged several risks, including macroeconomic uncertainty, competitive pressures, and execution challenges. However, Walsh argued that these risks are more than reflected in the current valuation.</p>
          
          <p>${stock.symbol} shares gained 2.8% in pre-market trading following the upgrade.</p>
          
          <p class="disclaimer"><em>Goldman Sachs has an investment banking relationship with ${stock.company_name}.</em></p>
        `
      },
      // EARNINGS MISS
      {
        type: 'earnings_miss',
        sentiment: 'bearish',
        category: 'earnings',
        generateHeadline: (stock) => `${stock.company_name} Falls Short of Estimates, Guidance Disappoints Investors`,
        generateSummary: (stock) => `Shares tumbled after the company reported weaker-than-expected results and lowered its full-year outlook citing macroeconomic headwinds.`,
        generateFullArticle: (stock) => `
          <h2>${stock.company_name} Misses Quarterly Targets, Stock Slides</h2>
          <p class="byline">By Patricia Williams | Financial Analyst | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>NEW YORK</strong> — ${stock.company_name} (${stock.symbol}) shares fell sharply in after-hours trading Wednesday after the company reported quarterly results that missed analyst expectations and issued disappointing forward guidance.</p>
          
          <p>The stock dropped 7.3% to $${(120 + Math.random() * 60).toFixed(2)} in extended trading, wiping out approximately $8 billion in market value.</p>
          
          <h3>Results Overview</h3>
          <p>The company reported earnings per share of $1.82, below the consensus estimate of $2.15. Revenue of $14.2 billion also fell short of the $15.1 billion Wall Street had expected.</p>
          
          <ul>
            <li>EPS of $1.82 vs. estimate of $2.15</li>
            <li>Revenue of $14.2B vs. estimate of $15.1B</li>
            <li>Gross margin contracted 180 basis points</li>
            <li>Operating expenses came in higher than planned</li>
          </ul>
          
          <h3>Management Commentary</h3>
          <p>"We faced several headwinds this quarter that impacted our results," the CEO acknowledged during the earnings call. "We're taking decisive action to address these challenges and remain confident in our long-term strategy."</p>
          
          <p>The company pointed to macroeconomic pressures, supply chain disruptions, and increased competition as factors affecting performance.</p>
          
          <h3>Lowered Outlook</h3>
          <p>Perhaps more concerning to investors, ${stock.company_name} lowered its full-year guidance. The company now expects revenue of $58-60 billion, down from its previous forecast of $62-65 billion.</p>
          
          <h3>Analyst Reactions</h3>
          <p>Several analysts downgraded the stock following the results. UBS cut its rating to "Neutral" from "Buy," writing: "The magnitude of the guidance cut was surprising and raises questions about competitive dynamics."</p>
          
          <p>However, some analysts remain constructive, viewing the selloff as overdone. Barclays maintained its "Overweight" rating, suggesting the stock offers value at current levels.</p>
          
          <p class="disclaimer"><em>Disclosure: The author holds no position in ${stock.symbol}.</em></p>
        `
      },
      // MARKET LEADER
      {
        type: 'sector_leader',
        sentiment: 'bullish',
        category: 'sector',
        generateHeadline: (stock) => `${stock.company_name} Emerges as Sector Leader Amid Industry Transformation`,
        generateSummary: (stock) => `Industry analysts highlight ${stock.symbol}'s strong positioning as the sector undergoes significant structural changes and consolidation.`,
        generateFullArticle: (stock) => `
          <h2>${stock.company_name} Well-Positioned for Industry Shift</h2>
          <p class="byline">By Robert Harrison | Industry Analyst | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>CHICAGO</strong> — As the industry undergoes its most significant transformation in decades, ${stock.company_name} (${stock.symbol}) is emerging as a clear leader, according to a comprehensive new report from McKinsey & Company.</p>
          
          <p>The analysis highlights how the company's early investments in technology, talent, and strategic partnerships have positioned it to capture outsized share of industry growth.</p>
          
          <h3>Competitive Advantages</h3>
          <p>"${stock.company_name} has built sustainable competitive moats that will be difficult for peers to replicate," the report notes. Key advantages include:</p>
          
          <ul>
            <li>Industry-leading technology platform</li>
            <li>Strong brand recognition and customer loyalty</li>
            <li>Extensive distribution network</li>
            <li>Deep talent pool and strong corporate culture</li>
          </ul>
          
          <h3>Market Opportunity</h3>
          <p>The broader industry is projected to grow at a 12% CAGR through 2028, reaching a total addressable market of $200 billion. ${stock.company_name} currently holds approximately 18% market share and is gaining ground on competitors.</p>
          
          <p>"We expect ${stock.company_name} to disproportionately benefit from industry tailwinds," said McKinsey partner Lisa Chen. "Their execution has been exceptional, and they have the resources to continue investing through the cycle."</p>
          
          <h3>Investment Implications</h3>
          <p>For investors, the report suggests that ${stock.symbol} offers an attractive risk-reward profile at current valuations. The stock trades at a modest premium to peers but offers superior growth and margin characteristics.</p>
          
          <p>${stock.symbol} shares have gained 34% year-to-date, outperforming the sector index by 12 percentage points.</p>
          
          <p class="disclaimer"><em>McKinsey's research is independent and not commissioned by ${stock.company_name}.</em></p>
        `
      },
      // REGULATORY CONCERN
      {
        type: 'regulatory',
        sentiment: 'bearish',
        category: 'company',
        generateHeadline: (stock) => `${stock.company_name} Faces Federal Investigation, Shares Drop 6%`,
        generateSummary: (stock) => `Federal regulators have opened an inquiry into the company's business practices, creating uncertainty for investors.`,
        generateFullArticle: (stock) => `
          <h2>Federal Probe Creates Uncertainty for ${stock.company_name}</h2>
          <p class="byline">By Michael Torres | Legal Affairs Correspondent | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>WASHINGTON</strong> — ${stock.company_name} (${stock.symbol}) shares fell 6.2% after news emerged that federal regulators have opened an investigation into certain company business practices.</p>
          
          <p>The investigation, confirmed by sources familiar with the matter, is focused on competitive practices and compliance with industry regulations. The scope and timeline of the probe remain unclear.</p>
          
          <h3>Company Response</h3>
          <p>In a statement, ${stock.company_name} said it is "fully cooperating with regulators" and "confident that our practices are lawful and appropriate."</p>
          
          <p>"We take compliance seriously and have robust systems in place to ensure we meet all regulatory requirements," a company spokesperson said. "We believe this inquiry will ultimately confirm that we operate with integrity."</p>
          
          <h3>Analyst Assessment</h3>
          <p>While the investigation creates near-term uncertainty, many analysts believe the impact will be manageable. "Regulatory inquiries are not uncommon for companies of this size," wrote Jefferies analyst Sarah Kim. "We don't expect material financial impact."</p>
          
          <p>However, some investors are taking a more cautious approach. "Until we have clarity on the scope of the investigation, it's difficult to assess the risk," said one portfolio manager who asked not to be named.</p>
          
          <h3>Historical Context</h3>
          <p>The company has faced regulatory scrutiny before and has generally resolved matters without significant penalties. In 2022, it settled a related inquiry for $95 million without admitting wrongdoing.</p>
          
          <p>${stock.symbol} closed at $${(130 + Math.random() * 50).toFixed(2)}, down $8.75 on heavy volume.</p>
          
          <p class="disclaimer"><em>This article is for informational purposes only.</em></p>
        `
      },
      // DIVIDEND NEWS
      {
        type: 'dividend',
        sentiment: 'bullish',
        category: 'company',
        generateHeadline: (stock) => `${stock.company_name} Raises Dividend by 15%, Announces $10B Buyback Program`,
        generateSummary: (stock) => `The company's board approved a significant dividend increase and new share repurchase authorization, signaling confidence in future cash flows.`,
        generateFullArticle: (stock) => `
          <h2>${stock.company_name} Boosts Shareholder Returns</h2>
          <p class="byline">By Katherine Lee | Dividend Analyst | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>NEW YORK</strong> — Income investors received welcome news today as ${stock.company_name} (${stock.symbol}) announced a 15% increase to its quarterly dividend and a new $10 billion share repurchase authorization.</p>
          
          <p>The new quarterly dividend of $1.12 per share represents the company's 12th consecutive annual increase, underscoring management's commitment to returning capital to shareholders.</p>
          
          <h3>Capital Allocation Details</h3>
          <ul>
            <li>Quarterly dividend increased to $1.12 from $0.97</li>
            <li>New dividend yield of approximately 2.8%</li>
            <li>$10 billion share repurchase authorization</li>
            <li>Replaces existing $4 billion program</li>
          </ul>
          
          <p>"Our strong financial position and confidence in our future cash flows allow us to significantly enhance our capital return program," said the company's CFO. "We remain committed to delivering value to our shareholders."</p>
          
          <h3>Balance Sheet Strength</h3>
          <p>${stock.company_name} ended the quarter with $22 billion in cash and short-term investments against $15 billion in debt. The company generates approximately $12 billion in annual free cash flow, providing ample capacity for both investments and returns.</p>
          
          <h3>Income Investor Appeal</h3>
          <p>For dividend-focused investors, ${stock.symbol} offers an attractive combination of current yield and growth. The company has increased its dividend at a 10% compound annual rate over the past decade.</p>
          
          <p>"This is exactly what income investors want to see," said John Martinez, a portfolio manager at Dividend Capital. "Consistent increases backed by strong cash generation."</p>
          
          <p>${stock.symbol} shares rose 2.1% on the announcement.</p>
          
          <p class="disclaimer"><em>Disclosure: The author holds no position in ${stock.symbol}.</em></p>
        `
      },
      // PARTNERSHIP
      {
        type: 'partnership',
        sentiment: 'bullish',
        category: 'company',
        generateHeadline: (stock) => `${stock.company_name} Partners with Microsoft on Strategic AI Initiative`,
        generateSummary: (stock) => `The multi-year collaboration will combine the companies' capabilities to develop next-generation artificial intelligence solutions.`,
        generateFullArticle: (stock) => `
          <h2>${stock.company_name} and Microsoft Forge AI Partnership</h2>
          <p class="byline">By David Park | Technology Reporter | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>SEATTLE</strong> — ${stock.company_name} (${stock.symbol}) announced a significant strategic partnership with Microsoft Corporation today, combining resources to accelerate the development and deployment of artificial intelligence technologies.</p>
          
          <p>The multi-year agreement, valued at over $2 billion, will see the companies collaborate on next-generation AI solutions for enterprise customers.</p>
          
          <h3>Partnership Scope</h3>
          <p>Under the terms of the agreement, ${stock.company_name} will leverage Microsoft's Azure cloud infrastructure and AI capabilities to enhance its product offerings. Microsoft will gain access to ${stock.company_name}'s industry expertise and customer relationships.</p>
          
          <ul>
            <li>Joint development of AI-powered solutions</li>
            <li>Co-selling and go-to-market collaboration</li>
            <li>Technology integration and interoperability</li>
            <li>Shared research and development initiatives</li>
          </ul>
          
          <p>"This partnership brings together the best of both companies," said ${stock.company_name}'s CEO. "Together, we can deliver transformative AI solutions that neither could achieve alone."</p>
          
          <h3>Market Reaction</h3>
          <p>Investors responded positively to the news, sending ${stock.symbol} shares up 4.5% in early trading. Analysts see the partnership as validation of ${stock.company_name}'s technology and market position.</p>
          
          <p>"This is a significant endorsement from one of the world's leading technology companies," wrote Wedbush analyst Dan Ives. "The partnership could be worth billions in incremental revenue over time."</p>
          
          <h3>Competitive Implications</h3>
          <p>The alliance creates a formidable competitor in the enterprise AI market, potentially challenging other major players. Industry observers expect the partnership to accelerate innovation and market adoption.</p>
          
          <p class="disclaimer"><em>Microsoft did not respond to requests for comment.</em></p>
        `
      },
      // CEO INTERVIEW
      {
        type: 'interview',
        sentiment: 'neutral',
        category: 'company',
        generateHeadline: (stock) => `${stock.company_name} CEO Outlines Bold 5-Year Vision in Exclusive Interview`,
        generateSummary: (stock) => `In a wide-ranging discussion, the CEO shared insights on strategy, competition, and the company's ambitious growth plans.`,
        generateFullArticle: (stock) => `
          <h2>Inside ${stock.company_name}: CEO Shares Strategic Vision</h2>
          <p class="byline">By Emma Richards | Business Features Editor | ${new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
          
          <p><strong>PALO ALTO</strong> — In an exclusive interview with our publication, ${stock.company_name}'s (${stock.symbol}) CEO outlined an ambitious five-year strategic vision that aims to double the company's revenue while expanding into new markets.</p>
          
          <p>Speaking from the company's newly renovated headquarters, the CEO discussed everything from competitive strategy to company culture in a candid conversation.</p>
          
          <h3>Growth Strategy</h3>
          <p>"We see a path to doubling our business over the next five years," the CEO said. "This will come from a combination of organic growth, strategic acquisitions, and expansion into adjacent markets."</p>
          
          <p>The company has identified three primary growth vectors:</p>
          <ul>
            <li>Deepening relationships with existing customers</li>
            <li>Geographic expansion, particularly in emerging markets</li>
            <li>New product development leveraging core capabilities</li>
          </ul>
          
          <h3>On Competition</h3>
          <p>"We respect our competitors, but we're not focused on them," the CEO explained. "We're focused on delighting our customers and solving their problems. If we do that well, the competitive dynamics take care of themselves."</p>
          
          <h3>Culture and Talent</h3>
          <p>The CEO emphasized the importance of company culture in driving success. "Our people are our greatest asset. We've invested heavily in creating an environment where talented people can do their best work."</p>
          
          <p>The company has been recognized as one of the "Best Places to Work" by multiple publications and maintains high employee satisfaction scores.</p>
          
          <h3>Challenges Ahead</h3>
          <p>Asked about potential headwinds, the CEO acknowledged regulatory uncertainty and talent competition as ongoing challenges. "These are issues every company our size faces. We're well-prepared to navigate them."</p>
          
          <p>${stock.symbol} shares were essentially flat following the interview's publication.</p>
          
          <p class="disclaimer"><em>This interview has been edited for length and clarity.</em></p>
        `
      }
    ];

    // Generate 2-3 news items per sample stock
    sampleStocks.forEach((stock, stockIndex) => {
      if (!stock) return;
      
      // Pick 2-3 random templates for each stock
      const numArticles = Math.floor(Math.random() * 2) + 2;
      const shuffledTemplates = [...newsTemplates].sort(() => Math.random() - 0.5);
      
      for (let i = 0; i < Math.min(numArticles, shuffledTemplates.length); i++) {
        const template = shuffledTemplates[i];
        const hoursAgo = Math.floor(Math.random() * 72);
        const timeAgo = hoursAgo < 1 ? 'Just now' :
          hoursAgo < 24 ? `${hoursAgo}h ago` :
          hoursAgo < 48 ? 'Yesterday' : `${Math.floor(hoursAgo / 24)} days ago`;

        allNews.push({
          id: `${stock.stock_id}-${i}`,
          stockId: stock.stock_id,
          symbol: stock.symbol,
          companyName: stock.company_name,
          headline: template.generateHeadline(stock),
          summary: template.generateSummary(stock),
          fullArticle: template.generateFullArticle(stock),
          source: ['Bloomberg', 'Reuters', 'CNBC', 'MarketWatch', 'The Wall Street Journal', 'Yahoo Finance', 'Financial Times'][Math.floor(Math.random() * 7)],
          timeAgo,
          hoursAgo,
          category: template.category,
          sentiment: template.sentiment,
          readTime: Math.floor(Math.random() * 4) + 3,
          author: ['Sarah Mitchell', 'James Chen', 'Patricia Williams', 'Robert Harrison', 'David Park', 'Emma Richards'][Math.floor(Math.random() * 6)]
        });
      }
    });

    // Sort by time (most recent first)
    return allNews.sort((a, b) => a.hoursAgo - b.hoursAgo).slice(0, 50);
  };

  useEffect(() => {
    // Simulate loading delay
    const timer = setTimeout(() => {
      setNews(generateStockNews());
      setLoading(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [stocks]);

  const filteredNews = useMemo(() => {
    if (filter === 'all') return news;
    return news.filter(item => item.sentiment === filter);
  }, [news, filter]);

  const getSentimentIcon = (sentiment) => {
    switch (sentiment) {
      case 'bullish': return '📈';
      case 'bearish': return '📉';
      default: return '📊';
    }
  };

  const getSentimentColor = (sentiment) => {
    switch (sentiment) {
      case 'bullish': return theme.colors.success;
      case 'bearish': return theme.colors.danger;
      default: return theme.colors.text.muted;
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'earnings': return '💰';
      case 'market': return '🏛️';
      case 'sector': return '📊';
      case 'company': return '🏢';
      case 'analysis': return '🔍';
      default: return '📰';
    }
  };

  const styles = {
    container: {
      ...commonStyles.glassCard,
      padding: theme.spacing.md,
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: theme.spacing.md,
      paddingBottom: theme.spacing.sm,
      borderBottom: `1px solid ${theme.colors.border}`
    },
    title: {
      fontSize: theme.fontSize.lg,
      fontWeight: 600,
      color: theme.colors.text.primary,
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.sm
    },
    filterBtns: {
      display: 'flex',
      gap: theme.spacing.xs
    },
    filterBtn: {
      padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
      borderRadius: theme.borderRadius.md,
      border: 'none',
      fontSize: theme.fontSize.xs,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      backgroundColor: theme.colors.card,
      color: theme.colors.text.secondary
    },
    filterBtnActive: {
      backgroundColor: theme.colors.accent,
      color: '#fff'
    },
    newsList: {
      flex: 1,
      overflow: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: theme.spacing.sm
    },
    newsItem: {
      padding: theme.spacing.md,
      backgroundColor: theme.colors.card,
      borderRadius: theme.borderRadius.md,
      cursor: 'pointer',
      transition: 'all 0.2s ease',
      border: `1px solid transparent`
    },
    newsItemHover: {
      borderColor: theme.colors.border,
      transform: 'translateX(4px)'
    },
    newsHeader: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: theme.spacing.sm,
      marginBottom: theme.spacing.xs
    },
    categoryIcon: {
      fontSize: '20px',
      marginTop: '2px'
    },
    headline: {
      fontSize: theme.fontSize.sm,
      fontWeight: 500,
      color: theme.colors.text.primary,
      lineHeight: 1.4,
      flex: 1
    },
    sentimentBadge: {
      fontSize: '14px'
    },
    newsMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.md,
      fontSize: theme.fontSize.xs,
      color: theme.colors.text.muted,
      marginLeft: '28px'
    },
    source: {
      color: theme.colors.accent
    },
    expandedContent: {
      marginTop: theme.spacing.md,
      marginLeft: '28px',
      paddingTop: theme.spacing.md,
      borderTop: `1px solid ${theme.colors.border}`
    },
    summary: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.text.secondary,
      lineHeight: 1.6,
      marginBottom: theme.spacing.sm
    },
    readMore: {
      fontSize: theme.fontSize.sm,
      color: theme.colors.accent,
      cursor: 'pointer',
      display: 'inline-flex',
      alignItems: 'center',
      gap: theme.spacing.xs,
      padding: `${theme.spacing.xs} ${theme.spacing.sm}`,
      backgroundColor: `${theme.colors.accent}15`,
      borderRadius: theme.borderRadius.sm,
      marginTop: theme.spacing.sm,
      transition: 'all 0.2s ease'
    },
    // Article Modal Styles
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      backdropFilter: 'blur(10px)',
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'center',
      zIndex: 2000,
      padding: theme.spacing.sm,
      paddingTop: theme.spacing.md,
      overflowY: 'auto'
    },
    modalContent: {
      ...commonStyles.glassCard,
      width: '100%',
      maxWidth: '700px',
      maxHeight: 'calc(100vh - 2rem)',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      padding: theme.spacing.sm,
      borderBottom: `1px solid ${theme.colors.border}`,
      gap: theme.spacing.sm
    },
    modalMeta: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.sm,
      fontSize: theme.fontSize.xs,
      color: theme.colors.text.muted,
      marginTop: '4px',
      flexWrap: 'wrap'
    },
    modalSource: {
      color: theme.colors.accent,
      fontWeight: 500
    },
    modalSentiment: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      padding: '2px 6px',
      borderRadius: theme.borderRadius.sm,
      fontSize: '10px',
      fontWeight: 500
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      fontSize: '18px',
      cursor: 'pointer',
      color: theme.colors.text.muted,
      padding: '4px',
      borderRadius: theme.borderRadius.sm,
      transition: 'all 0.2s ease',
      flexShrink: 0
    },
    articleBody: {
      flex: 1,
      overflow: 'auto',
      padding: theme.spacing.sm
    },
    loading: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '200px',
      color: theme.colors.text.muted
    },
    loadingDots: {
      display: 'inline-flex',
      gap: '4px'
    },
    dot: {
      width: '8px',
      height: '8px',
      backgroundColor: theme.colors.accent,
      borderRadius: '50%',
      animation: 'pulse 1.4s ease-in-out infinite'
    },
    liveIndicator: {
      display: 'flex',
      alignItems: 'center',
      gap: theme.spacing.xs,
      fontSize: theme.fontSize.xs,
      color: theme.colors.success
    },
    liveDot: {
      width: '8px',
      height: '8px',
      backgroundColor: theme.colors.success,
      borderRadius: '50%',
      animation: 'pulse 2s ease-in-out infinite'
    },
    emptyState: {
      textAlign: 'center',
      padding: theme.spacing.xl,
      color: theme.colors.text.muted
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={styles.title}>
            <span>📰</span>
            Market News
          </div>
        </div>
        <div style={styles.loading}>
          <div style={styles.loadingDots}>
            <div style={{ ...styles.dot, animationDelay: '0s' }} />
            <div style={{ ...styles.dot, animationDelay: '0.2s' }} />
            <div style={{ ...styles.dot, animationDelay: '0.4s' }} />
          </div>
          <span style={{ marginLeft: theme.spacing.sm }}>Loading latest news...</span>
        </div>
        <style>
          {`@keyframes pulse { 0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); } 40% { opacity: 1; transform: scale(1); } }`}
        </style>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <style>
        {`@keyframes pulse { 0%, 80%, 100% { opacity: 0.3; transform: scale(0.8); } 40% { opacity: 1; transform: scale(1); } }`}
      </style>
      
      <div style={styles.header}>
        <div style={styles.title}>
          <span>📰</span>
          Market News
          <div style={styles.liveIndicator}>
            <div style={styles.liveDot} />
            LIVE
          </div>
        </div>
        <div style={styles.filterBtns}>
          {[
            { key: 'all', label: 'All' },
            { key: 'bullish', label: '📈 Bullish' },
            { key: 'bearish', label: '📉 Bearish' }
          ].map(f => (
            <button
              key={f.key}
              style={{
                ...styles.filterBtn,
                ...(filter === f.key ? styles.filterBtnActive : {})
              }}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div style={styles.newsList}>
        {filteredNews.length === 0 ? (
          <div style={styles.emptyState}>
            No {filter} news at the moment
          </div>
        ) : (
          filteredNews.map(item => (
            <div
              key={item.id}
              style={styles.newsItem}
              onClick={() => setExpandedArticle(expandedArticle === item.id ? null : item.id)}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = theme.colors.border;
                e.currentTarget.style.transform = 'translateX(4px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'transparent';
                e.currentTarget.style.transform = 'none';
              }}
            >
              <div style={styles.newsHeader}>
                <span style={styles.categoryIcon}>{getCategoryIcon(item.category)}</span>
                <span style={styles.headline}>{item.headline}</span>
                <span style={styles.sentimentBadge}>{getSentimentIcon(item.sentiment)}</span>
              </div>
              
              <div style={styles.newsMeta}>
                <span style={styles.source}>{item.source}</span>
                <span>•</span>
                <span>{item.timeAgo}</span>
                <span>•</span>
                <span>{item.readTime} min read</span>
              </div>

              {expandedArticle === item.id && (
                <div style={styles.expandedContent}>
                  <p style={styles.summary}>{item.summary}</p>
                  <span 
                    style={styles.readMore}
                    onClick={(e) => {
                      e.stopPropagation();
                      setFullArticleModal(item);
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = `${theme.colors.accent}30`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = `${theme.colors.accent}15`;
                    }}
                  >
                    📖 Read full article →
                  </span>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Full Article Modal */}
      {fullArticleModal && (
        <div 
          style={styles.modalOverlay}
          onClick={() => setFullArticleModal(null)}
        >
          <div 
            style={styles.modalContent}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={styles.modalHeader}>
              <div style={{ flex: 1 }}>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: theme.spacing.sm,
                  marginBottom: theme.spacing.xs
                }}>
                  <span style={{ fontSize: '20px' }}>{getCategoryIcon(fullArticleModal.category)}</span>
                  <span style={{
                    ...styles.modalSentiment,
                    backgroundColor: fullArticleModal.sentiment === 'bullish' 
                      ? `${theme.colors.success}20` 
                      : fullArticleModal.sentiment === 'bearish'
                      ? `${theme.colors.danger}20`
                      : `${theme.colors.text.muted}20`,
                    color: fullArticleModal.sentiment === 'bullish' 
                      ? theme.colors.success 
                      : fullArticleModal.sentiment === 'bearish'
                      ? theme.colors.danger
                      : theme.colors.text.secondary
                  }}>
                    {getSentimentIcon(fullArticleModal.sentiment)} {fullArticleModal.sentiment.toUpperCase()}
                  </span>
                </div>
                <div style={styles.modalMeta}>
                  <span style={styles.modalSource}>{fullArticleModal.source}</span>
                  <span>•</span>
                  <span>{fullArticleModal.timeAgo}</span>
                  <span>•</span>
                  <span>{fullArticleModal.readTime} min read</span>
                  <span>•</span>
                  <span style={{ color: theme.colors.accent }}>{fullArticleModal.symbol}</span>
                </div>
              </div>
              <button 
                style={styles.closeBtn}
                onClick={() => setFullArticleModal(null)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = theme.colors.card;
                  e.currentTarget.style.color = theme.colors.text.primary;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = theme.colors.text.muted;
                }}
              >
                ✕
              </button>
            </div>
            <div style={styles.articleBody}>
              <style>
                {`
                  .article-content h2 {
                    font-size: 1.1rem;
                    font-weight: 700;
                    color: ${theme.colors.text.primary};
                    margin-bottom: 0.5rem;
                    line-height: 1.3;
                  }
                  .article-content h3 {
                    font-size: 0.9rem;
                    font-weight: 600;
                    color: ${theme.colors.text.primary};
                    margin: 0.75rem 0 0.4rem 0;
                  }
                  .article-content p {
                    font-size: 0.8rem;
                    line-height: 1.5;
                    color: ${theme.colors.text.secondary};
                    margin-bottom: 0.5rem;
                  }
                  .article-content p.byline {
                    color: ${theme.colors.text.muted};
                    font-size: 0.7rem;
                    margin-bottom: 0.75rem;
                    padding-bottom: 0.5rem;
                    border-bottom: 1px solid ${theme.colors.border};
                  }
                  .article-content p.disclaimer {
                    font-size: 0.65rem;
                    color: ${theme.colors.text.muted};
                    margin-top: 1rem;
                    padding-top: 0.5rem;
                    border-top: 1px solid ${theme.colors.border};
                  }
                  .article-content ul {
                    margin: 0.5rem 0;
                    padding-left: 1.2rem;
                  }
                  .article-content li {
                    font-size: 0.8rem;
                    line-height: 1.5;
                    color: ${theme.colors.text.secondary};
                    margin-bottom: 0.25rem;
                  }
                  .article-content strong {
                    color: ${theme.colors.text.primary};
                  }
                `}
              </style>
              <div 
                className="article-content"
                dangerouslySetInnerHTML={{ __html: fullArticleModal.fullArticle }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default NewsFeed;
