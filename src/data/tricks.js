// Popular calculation tricks used by exam teachers, written in our own words. [name, how, example]
export const TRICKS = [
  ['Multiply', [
    ['Base method, near 100', 'Write how far each number is from 100. Cross add or subtract, then multiply the gaps. The gap part needs 2 digits.', '97 × 94: gaps 3 and 6. 97 − 6 = 91 and 3 × 6 = 18, so 9118'],
    ['Base method, above 100', 'Same idea, but add the extra.', '104 × 107: 104 + 7 = 111 and 4 × 7 = 28, so 11128'],
    ['One above, one below 100', 'Cross add, put 00, then subtract the gap product.', '103 × 96: 103 − 4 = 99, so 9900 − 12 = 9888'],
    ['Teens × teens', 'First number + units of the second, × 10, then add units × units.', '13 × 17: (13 + 7) × 10 + 21 = 221'],
    ['Crosswise', 'Right × right, then cross products added, then left × left. Carry as you go.', '34 × 12: 8, then 3 × 2 + 4 × 1 = 10, then 3. So 408'],
    ['Same tens, units add to 10', 'Tens × (tens + 1), then units × units.', '64 × 66: 6 × 7 = 42 and 4 × 6 = 24, so 4224'],
    ['× 11', 'Write the digit sum in the middle. Carry if it is 10 or more.', '78 × 11: 7 (15) 8 becomes 858'],
    ['× 99 or 999', 'Take 1 away, then write what is missing to 99 or 999.', '46 × 99: 45, then 99 − 45 = 54, so 4554'],
    ['× 5, 25, 125', '× 5 = half × 10. × 25 = quarter × 100. × 125 = one eighth × 1000.', '72 × 25 = 18 × 100 = 1800'],
    ['Break one number', 'Split it into easy parts.', '46 × 23 = 46 × 20 + 46 × 3 = 920 + 138 = 1058']]],
  ['Squares and cubes', [
    ['Ends in 5', 'Tens × (tens + 1), then write 25.', '85²: 8 × 9 = 72, so 7225'],
    ['Near 50', '25 + gap (or − gap) in front, then gap² in 2 digits.', '53²: 25 + 3 = 28 and 09, so 2809'],
    ['Near 100', 'Number + gap (or − gap) in front, then gap² in 2 digits.', '96²: 96 − 4 = 92 and 16, so 9216'],
    ['Any two-digit square', 'a², 2ab, b². Carry from the right.', '43²: 16, 24, 9 becomes 1849'],
    ['From a square you know', 'Next square = this square + this number + next number.', '31² = 900 + 30 + 31 = 961'],
    ['Difference of squares', '(a − b)(a + b).', '68² − 32² = 36 × 100 = 3600']]],
  ['Roots', [
    ['Perfect square root', 'The last digit gives two choices. The front part gives the tens. Compare with the square ending in 5.', '√4489: ends in 3 or 7, tens 6. 65² = 4225 is smaller, so 67'],
    ['Perfect cube root', 'The last digit fixes the units. Drop 3 digits; the rest gives the tens.', '∛39304: ends in 4, so units 4. 39 is between 27 and 64, so tens 3: 34'],
    ['Rough square root', 'Nearest root + gap ÷ (2 × root).', '√27 is about 5 + 2 ÷ 10 = 5.2']]],
  ['Percentages and fractions', [
    ['10%, 5%, 1% blocks', 'Move the point for 10% and 1%, then build.', '37% of 240: 72 + 14.4 + 2.4 = 88.8'],
    ['Swap', 'x% of y = y% of x.', '44% of 25 = 25% of 44 = 11'],
    ['Percent as a fraction', 'Learn 1/2 to 1/20, then multiply.', '37.5% of 96 = 3/8 of 96 = 36'],
    ['Percent of a total', 'Bring the total near 100, 1000 or an easy number.', '18 out of 40 = 45 out of 100 = 45%'],
    ['Two changes together', 'a + b + ab/100, with minus signs for falls.', '+20% and −10%: 20 − 10 − 2 = +8%']]],
  ['Add, subtract, divide', [
    ['Add from the left', 'Tens first, then units. Round and correct.', '68 + 57 = 110 + 15 = 125'],
    ['Subtract by adding up', 'Go from the small number to the large one.', '503 − 268: 32 + 203 = 235'],
    ['Pair to 10 or 100', 'Join numbers that make a round total.', '37 + 48 + 63 + 52 = 100 + 100 = 200'],
    ['Divide in steps', 'Break the divisor.', '504 ÷ 24 = 504 ÷ 4 ÷ 6 = 126 ÷ 6 = 21'],
    ['÷ 5, 25, 125', '÷ 5 = × 2 ÷ 10. ÷ 25 = × 4 ÷ 100. ÷ 125 = × 8 ÷ 1000.', '1175 ÷ 25 = 4700 ÷ 100 = 47']]],
  ['Pick the option quickly', [
    ['Digit sum check', 'Add the digits of each number and ignore 9s. Do the sum with these small numbers. The answer must have the same digit sum. Exact answers only, and it cannot catch swapped digits.', '58 × 96 = 5568: 4 × 6 = 24 → 6, and 5568 → 24 → 6'],
    ['Last digit check', 'Work out only the last digit.', '137 × 243 must end in 7 × 3 = 21, so in 1'],
    ['Estimate', 'Round to easy numbers. Use it when the options are far apart.', '19.8% of 603 is about 120']]],
]
// Teacher: Navneet Tiwari (Viral Maths). Links only, opened on YouTube.
export const VIDEOS = [
  ['Top 10 calculation approaches', 'q9t9pYa00E8'], ['Percentage tricks', 'RnqMaWriqXc'], ['Percentage to fraction conversion', '6POCMCMhSgI'], ['Learn fractional values of percentages', 'm7-kiX-g7YY'], ['Percentage from zero, full class', '6zejYctLMzM'], ['Calculation speed: 30-day plan', '8w9LSWm3mpM'],
]
// Named exam methods for some question types: topic, then question type number
export const POP = {
  percentages: { 7: 'Flip the fraction. Price × 5/4 means quantity × 4/5. The product stays the same.', 9: 'Marks method: 35% = 105 marks. So 5% = 15 and 100% = 300.', 10: 'Ratio method: 70% and 30% is 7 : 3. The gap of 4 parts = 2,600, so 10 parts = 6,500.', 11: 'Fraction chain: 7/10 × 3/4 = 21/40 is left. So 21 parts = 12,600 and 40 parts = 24,000.' },
  profit_loss: { 0: 'Ratio method: CP : SP = 800 : 880 = 10 : 11. One part more on 10 is 10%.', 5: 'Ratio method: 95% : 115% = 19 : 23. 855 ÷ 19 = 45, then 45 × 23 = 1,035.', 7: 'Fraction chain: 7/10 × 9/10 = 63/100, so 37% is gone.', 9: 'Fraction chain: 6/5 × 3/4 = 9/10, so a 10% loss.', 10: 'Ratio method: he gives 950 and charges for 1000, so 19 : 20. Gain = 1/19, about 5.26%.' },
  interest: { 4: 'Tree method: 20% of 2000 = 400 for each of 2 years, plus 20% of 400 = 80. Total 880.', 5: 'Tree method: the extra branch is 5% of the first year’s interest. 5% of 800 = 40.', 7: 'Ratio method: 5% = 1/20, so 20² : 21² = 400 : 441. Then 12,000 ÷ 400 × 441 = 13,230.', 9: 'Ratio method: 4840 : 5324 = 10 : 11. One part more on 10 is 10%.' },
  ratio_proportion: { 4: 'Two-row method: write 4 : 5 and 5 : 6 in two rows. Fill each empty place with its neighbour (4 5 5 and 5 5 6), then multiply down: 20 : 25 : 30.', 6: 'Cross method: k = added number × (gap of new parts) ÷ (gap of cross products). 3 × 1 ÷ (9 − 8) = 3, so the smaller number is 2 × 3 = 6.', 10: 'Cover method: for 3A = 4B = 6C, cover A and multiply the others: 24. Cover B: 18. Cover C: 12. So 4 : 3 : 2.' },
  averages: { 3: 'Alligation: the groups are 35 and 15, so 7 : 3. Go 3/10 of the way from 62 to 68: 62 + 1.8 = 63.8.', 8: 'LCM method: distance 180. Total 360 km in 3 + 2 hours = 72.' },
  mixtures: { 1: 'Alligation cross: 45 − 25 = 20 and 25 − 20 = 5. So 20 : 5 = 4 : 1.', 3: 'Alligation: 4 L and 2 L is 2 : 1. Go 1/3 of the way from 20 to 80: 40%.', 4: 'Ratio method: one tenth goes each time, so 10³ : 9³ = 1000 : 729. 50 × 0.729 = 36.45 L.' },
  ages: { 2: 'Equal gap method: 4 : 1 has gap 3, and 2 : 1 has gap 1. Make both gaps 3: 4 : 1 and 6 : 3. The son goes from 1 part to 3 parts in 24 years, so one part = 12.', 3: 'Equal gap method: 5 : 7 has gap 2. Write 3 : 4 as 6 : 8. One part = 6 years, so Sana is 30.' },
  time_work: { 0: 'LCM method: 12 units of work. 1 + 2 = 3 units a day, so 4 days.', 7: 'LCM method: 30 units. Two days do 3 + 2 = 5, so 6 pairs = 12 days.' },
  pipes: { 3: 'LCM method: a 60-litre tank. 3 + 2 − 1 = 4 litres an hour, so 15 hours.' },
  speed_distance: { 3: 'Flip the ratio: speed 5 : 6 means time 6 : 5. One part = 15 minutes, so the usual time is 5 parts = 75.', 9: 'Ratio method: 100 : 80 = 5 : 4. So 10 ÷ 5 × 4 = 8 m/s.' },
}
