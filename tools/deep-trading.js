// Deepens course 41 to 10 topics per level. Run after add-ai-trading-courses.js.
// title~explanation~example~practice~question~right~wrong~wrong
const fs=require('fs'),path=require('path'),pub=path.join(__dirname,'..','public');
const raw=`
How markets work~Buyers post bids and sellers post asks. A trade happens when one side accepts the other's price.~Bid 99, ask 100: buying now costs 100.~Watch one live quote for five minutes.~An immediate buy pays the~Ask~Bid~Average
Choosing a market~Stocks, forex and crypto differ in hours, costs, swings and regulation. Master one first.~Crypto trades all week; most stock exchanges do not.~Compare the fees of two markets.~A beginner should~Focus on one market~Trade everything~Ignore fees
Order types~Market orders fill now. Limit orders set your price. Stop orders trigger when a level is reached, but may fill worse.~A stop at 95 may fill at 93 after a gap.~Place each type on demo.~Which sets your price?~Limit~Market~Neither
The true cost~Spread, commission, slippage and overnight fees all reduce results.~Gain 10, costs 3: you keep 7.~List every fee your broker charges.~Costs make results~Lower~Higher~Unchanged
Candlesticks~Each candle shows open, high, low and close. Wicks show prices that did not hold.~Open 10, close 12 is a rising candle.~Describe five candles.~A wick shows~Rejected prices~Fees~Volume
Timeframes~Higher timeframes give direction; lower ones help with timing. Fix yours in advance.~Daily for trend, hourly for entry.~Mark one trend on both.~Direction comes from the~Higher timeframe~Latest tick~News ticker
Leverage and margin~Borrowed exposure magnifies losses as well as gains and can close your position.~At 10x, a 10% fall wipes your margin, before fees.~Calculate the loss at 5x for a 4% fall.~At 5x, a 4% fall loses~20%~4%~9%
Choosing a broker~Check the licence on the regulator's own site, fees and withdrawal terms.~A promise of fixed returns is a warning sign.~Verify one broker's licence.~Guaranteed profit is~A warning sign~Normal~A licence
Demo trading~Practise your process with virtual money. Real money adds emotion, so start tiny later.~Treat a 1,000 demo like your real budget.~Make ten demo trades.~Demo mainly tests your~Process~Luck~Internet
Money you can lose~Never use rent, fees, food money or loans. Most short-term traders lose.~Set aside only spare money.~Write your maximum total loss.~Trade with~Spare money~Loans~Rent
Trend structure~An uptrend makes higher highs and higher lows. A break of the last low is a caution.~Lows 10, 12, 14 are rising.~Label swings on a chart.~Uptrend lows are~Higher~Lower~Equal
Support and resistance~Zones where price has reacted before. They are areas, not exact lines, and they break.~Several turns near 50 form a zone.~Mark three zones.~Treat them as~Zones~Guarantees~Exact ticks
Trendlines~Join swing lows or highs. Do not redraw them to fit your hope.~Two points draw it; a third tests it.~Draw two lines.~A line is tested by a~Third touch~First point~Colour
Breakouts~Price leaves a range. False breakouts are common, so wait for your rule.~A close above 50, then a retest.~Find two failed breakouts.~Breakouts can~Fail~Never fail~Remove risk
Pullbacks~A temporary move against the trend can offer a tighter stop.~Rise to 120, dip to 112, then turn.~Mark five pullbacks.~A pullback moves~Against the trend~With it~Nowhere
Moving averages~They smooth past prices and always lag. Use them as context.~A rising 50-period average suggests upward drift.~Compare 20 and 50 periods.~Averages~Lag price~Predict it~Set fees
Volume~Activity behind a move. Forex volume from brokers is only partial.~A breakout on high volume has more participation.~Compare volume on two moves.~Volume measures~Activity~Profit~Spread
RSI and momentum~RSI runs from 0 to 100. A high reading can stay high in strong trends.~RSI 75 alone is no sell signal.~Watch RSI through one trend.~High RSI means a certain fall~No~Yes~Always
Volatility and ATR~ATR estimates the typical range, helping set stops and size.~If ATR is 4, a 1 stop is very tight.~Note ATR on two assets.~ATR measures~Typical range~Direction~Fees
News events~Data releases can cause gaps and wide spreads. Know the calendar.~A rate decision can jump past your stop.~List this week's events.~Around major news~Risk rises~Fills are certain~Spreads vanish
Position sizing~Size equals money at risk divided by stop distance. Include costs.~Account 1,000, risk 1% = 10; stop 2 gives 5 units.~Size three trades.~Risk 20, stop 4: size~5~80~16
Stop placement~Put the stop where your idea is proven wrong, then size to it.~Below the swing low, not a random amount.~Justify three stops.~Set size~After the stop~Before any stop~By mood
Reward to risk~Express gain in multiples of risk, called R.~Risk 10, gain 25 is 2.5R.~Record five trades in R.~Risk 10, gain 30 is~3R~1R~30R
Expectancy~Win rate times average win minus loss rate times average loss.~40% of 2R minus 60% of 1R = 0.2R.~Calculate it for 20 trades.~50% wins of 1R, losses 1R, before costs~0R~1R~-1R
Drawdown~A fall from your peak needs a larger gain to recover.~Lose 50% and you need 100% to return.~Set a drawdown pause level.~After a 20% loss you need~25%~20%~10%
Correlation~Similar assets can move together, so risks add up.~Three crypto longs may act like one big trade.~Group your watchlist.~Correlated trades can~Concentrate risk~Remove risk~Cut fees
Writing setups~State conditions so clearly another person could apply them.~Uptrend, pullback to zone, rising close.~Write one setup.~A good rule is~Specific~Vague~Secret
Backtesting~Apply fixed rules to past data, including losses and costs. Avoid seeing the future.~Reveal one candle at a time.~Test 30 cases.~Backtests should include~Costs~Only wins~Hindsight
Overfitting~Tuning rules to past noise looks good and fails later.~Ten filters for twenty trades is suspicious.~Retest on unused data.~Check a strategy on~Unseen data~The same data~One day
Sample size~A few trades can be luck. Results also change with market conditions.~Five wins prove very little.~Split results by trend and range.~Five wins show~Little~Certain skill~No risk
The trading plan~Put market, setup, risk, limits and review on one page.~Maximum 1% per trade, 3% per day.~Write your page.~A plan is made~Before trading~After losses~Never
Fear and greed~They cause early exits, chasing and oversized trades.~Buying after a huge candle from fear of missing out.~Note feelings before entry.~Chasing is driven by~Fear of missing out~The plan~Low fees
Revenge trading~Trying to win back losses usually breaks rules. Stop and step away.~Doubling size after a loss compounds risk.~Set a cooling-off rule.~After your loss limit~Stop~Double~Borrow
Journaling~Record reason, size, result, screenshot and rule following.~A losing trade can still be well executed.~Journal ten trades.~Judge execution by~Following rules~Profit only~Speed
Performance review~Group trades by setup and mistake. Change one thing at a time.~Most losses may come from one setup.~Do a monthly review.~Change~One thing~Everything~Nothing
Scam protection~Avoid signal sellers with guarantees, pressure or requests to manage your money.~"Send funds and I double them" is a scam.~List five red flags.~Share your password?~Never~With mentors~If promised profit
Records and tax~Keep statements. Tax rules differ by country, so ask a qualified adviser.~Export your history monthly.~Make a records folder.~Tax rules~Vary by country~Are identical~Do not exist
Going live carefully~Begin very small only after consistent rule following. Losses remain possible.~Halve size if discipline slips.~Set entry and exit criteria.~Go live~Very small~With everything~On loan
When not to trade~Skip poor conditions, illness, stress or unclear setups. Cash is a position.~No setup today means no trade.~Write three no-trade rules.~With no setup~Wait~Force one~Add leverage
Mastery capstone~Run your plan for at least 50 demo trades and report expectancy, drawdown, errors and limits. This does not guarantee future profit.~An honest report may conclude the strategy does not work.~Submit your one-page report.~A capstone should report~Losses and limits~Only wins~Predictions`.trim().split('\n').map(s=>s.split('~'));
const topics=raw.map(([t,x,e,p,q,a,b,c])=>[t,'<br><b>Explanation</b><br>'+x+'<br><br><b>Example</b><br>'+e+'<br><br><b>Practice</b><br>'+p,q.replace(/\?$/,''),a,b,c]);
if(topics.length!==40||raw.some(r=>r.length!==8))throw new Error('bad topic data '+topics.length);
const f=path.join(pub,'new-courses.json'),all=JSON.parse(fs.readFileSync(f)),c=all.find(x=>x.id===41);
c.levels=[0,1,2,3].map(l=>topics.slice(l*10,l*10+10));fs.writeFileSync(f,JSON.stringify(all));
c.levels.forEach((L,l)=>L.forEach((r,i)=>fs.writeFileSync(path.join(pub,'img','topics','41-'+l+'-'+i+'.svg'),'<svg xmlns="http://www.w3.org/2000/svg" width="640" height="300"><rect width="640" height="300" rx="22" fill="#1f5a3a"/><g fill="#fff" font-family="sans-serif" text-anchor="middle"><text x="320" y="140" font-size="30" font-weight="bold">'+r[0]+'</text><text x="320" y="190" font-size="18">Mastery in Trading</text></g></svg>')));
console.log('ok');
