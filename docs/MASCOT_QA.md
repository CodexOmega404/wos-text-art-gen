# Mascot and turtle animation review

Every new or changed drawing or animation passes this review before anyone is asked to approve it. The reviewer works like a senior character animator with fresh eyes. They judge rendered pictures and frame sequences, not the code or the author's description, and compare them with the request, the reference pictures and earlier remarks.

## What the reviewer gets

- The trick, walk, turn, leap and landing as frame sequences, each figure at least 250 px wide, with the time on every frame.
- The way it leaves and comes back, filmed on the real page.
- The real page at phone and computer size, with the mascot at its real size (50 px).
- The request in the person's own words, and any reference picture.

## Checklist

Give each item a pass or a fail for each mascot, and name the frame that shows it.

1. **Anatomy.** The right number of limbs. Arms start at the shoulders and legs at the hips. Joints bend the natural way, matching limbs have matching lengths, and nothing is detached or looks like a tube stuck on.
2. **Hands and paws.** Fully drawn, and really holding what they carry in every frame. A held prop stays in the hand: never at the wrist, forearm or elbow, and never beside the hand. It never passes through the body either: a blade, bow or stick is clear of the body or plainly in front of it along its whole length, not in front at one end and behind a shoulder or a cheek further up. Check it standing, walking, leaping, in every trick, and in the team show too, where both faults below were easiest to see.
3. **Silhouette.** No humps, doubled parts or floating pieces. Easy to recognize at 50 px, and easy to tell from the other mascots.
4. **Construction.** Objects look properly built and attached, and move as one piece.
5. **Movement.** True to how that animal or person moves, with weight, anticipation and follow-through. No sliding feet, jumps between frames or stiff parts.
6. **Transitions.** Walk, stop, turn, trick, leaving and coming back all flow into each other, facing both ways.
7. **Layers.** Tails, far legs, far arms, far wings and capes stay behind the body and the near feet. Nothing changes layer partway through a movement.
8. **On the page.** Looks right at phone and computer size, never covers text while it stands, walks or does its trick, and stands properly on the card's edge.
9. **Request and style.** Matches what was asked and the reference, and has the same line weight, proportions and finish as the other mascots.

## A new mascot

- Give it `added: 'YYYY-MM-DD'` in `MASCOTS`. Visitors who have not met it yet then see it before all others.
- After any new or changed drawing, add or correct its line in `tools/build_mascot_page.js`, run `node tools/build_mascot_page.js <empty folder>`, and publish the folder over the "Mascot designs" page, so that page never falls behind the sites (alliance, 27 December 2026).
- Copy it to AVG Toolkit with that repository's `tools/sync_from_guide.js`.

## Two mascots at once

On computers a second mascot drops by for about a minute and a half. Phones and tablets keep one. The two never share a stretch of edge, leap at the same time or cross. A trick that reaches far outside its drawing needs `aims: true`.

## The team show

A new or changed mascot also joins the "Avengers assemble" show, so look at it there too.

- Open the page with `?assemble` at the end of its address, or tap the small line above the title five times. The cast and the parts change every time.
- `node tools/check_team.js` plays all 144 combinations at three widths and checks when the show comes and goes.
- Set `aims: true` on a mascot whose trick reaches outside its own drawing. It then stands on the outside of the group, facing away from the others.
- In the group, check that no face stays hidden in a held pose, nobody touches the lettering or is cut by the edge, and paths don't cross in group moves.

## Arms: the most common failure

Unnatural arms are the alliance's biggest and most repeated complaint (27 December 2026), and an earlier review passed them. Check every mascot that has arms against this list, standing, walking, leaping and in **every frame** of every trick and of the team show. One miss fails the mascot. When in doubt, it fails.

1. **Shoulder.** The arm grows out of the body's outer edge at shoulder height. It never starts on the chest, neck, scarf or face, and its upper end never shows as a rounded tube or an open stub lying on the body.
2. **Two segments.** An upper arm and a forearm with a visible elbow. No noodles, and no single straight bar unless the arm is really stretched out.
3. **Elbow.** Bends the way a real one does: outward or back with the hand down, downward with the hand up, level behind the string hand when drawing a bow.
4. **Length.** Both arms are equally long, and keep that length while they move. A hand never goes where the arm can't reach. Move the prop or turn the body instead.
5. **Wrist and hand.** The hand continues the forearm. It closes around what it holds, and both hands sit on a prop where a person would hold it.
6. **Pose.** Try it yourself. If you can't hold the pose comfortably, neither can the mascot.
7. **Movement.** The shoulder stays put, the elbow travels in an arc and leads the hand. No popping elbows, stretching or layer changes in view.

In every frame, both the upper arm and the forearm can be seen, or the hidden part is clearly behind something. An arm that vanishes behind a collar, bow or cup leaves a loose hand.

Build arms with the helpers in `index.html`: `jointed()` for a hand that stays on something, `posedArm()` and `mixArm()` for an arm that swings. They keep the lengths and the elbow right. Moving a hand in a straight line past its own shoulder makes the elbow jump, so swing it round. Don't draw an arm as one curved line.

## Rules

- Fix every fail, render the frames again, and repeat the whole review for that mascot until all nine items pass.
- Say plainly what is still in doubt, for example anything not seen on a real phone.
- Check movement on the real page too. A hop bug once showed only there, not in a preview.

## Remarks so far

- Black cat: a front leg moved as one block. Walks need separate, jointed legs.
- Penguin: the back looked like a hump, and a flipper sat in the wrong place.
- Frog: did not move like a frog.
- Raven: the beak looked double.
- Turtle: an arm holding the sign looked like a fifth leg, and the sign's pole looked stuck on.
- British girl and elf hero: hands beside the things they held, and a missing second arm.
- Elf hero and archer: arms started in the middle of the chest and looked bent out of place.
- Penguin: the tail was drawn in front of a foot.
- Firefighter (found by the reviewer): arms left the shoulders when the hose went up, the hose was not joined to its coil, and the ladder turned round instead of the firefighter.
- Fox-mask girl (found by the reviewer): the mask appeared from nothing and changed layers in view. A prop comes out from behind the body, already in the hand, and changes layers only while it is hidden.
- Wolf-caller (found by the reviewer): the whistle sat behind his sleeve, and his tall hat still showed over the card's edge while he was hidden.
- Half angel, half demon (found by the reviewer): a foot sank into the card when it leaned over, and a hand shrank to a spike when it turned round.
- Long tricks (found by the reviewer): one ran on while the mascot left. A trick ends before the mascot walks off.
- Wolf-caller, paper towel archer and samurai cat (27 December 2026): unnatural arms, the biggest issue in both the drawing and the animation. This led to the arm list above and new arms on every mascot that has them.
- Wolf-caller: hair and clothes have to match the character that was asked for.
- Turkey: the outfit has to match the picture that was sent.
- Paper towel archer: no paper coming out from under him.
- Pea (27 December 2026): juggling with one hand up and the other down looked like the "6-7" meme. No mascot holds out both hands and bobs them up and down in turn, in tricks, dances or the team show.
- Samurai cat (27 December 2026): the sword left his hands in front of his chest, went behind his shoulder guard and came out beside his cheek, because the guard was drawn after the blade. The user saw it; our review had passed it.
- Fox-mask girl (27 December 2026): the mask hung behind her forearm, at the elbow, with the hand past it. The user saw it in the team show; our review had passed it. The mask is now placed from the hand that holds it.
- Elf hero (found while checking every other prop for the same faults): the lifted sword covered an eye.
- Team show (found by the reviewer): the samurai's blade lay across the face of whoever ran ahead, and the golden lion's nose covered the sword at the wolf-caller's hip. Whoever carries something long now runs behind the next one, and a mascot with `hip: true` gets more room beside it.
