# Make your own cats

The widget's background is one picture, in two versions: **before eating** and **after eating**. This page describes that picture and gives the prompts to make the same two versions from photos of your own cat (or two cats) with any image-generation AI that accepts reference photos.

The reference pictures are in [`source/`](source): `scene-before.png` and `scene-after.png`.

## What the picture must be

The widget puts its words and buttons on the lower part of the picture, so the layout is fixed:

- **Portrait, 2:3** (for example 1333 x 2000).
- **Two flat color blocks, nothing else.** The **top** is a plain **sky blue** block (about `#93CEE2`). The **bottom** is a big **cream-white cushion / blanket** (about `#FDEECF`) that fills the full width and everything below it. Its top edge is a soft, slightly wavy line a little below the middle of the picture (around 58% from the top).
- **The cats lie on the top edge of the cushion**, across the middle of the picture, so their bodies are against the blue and their paws or tail hang a little way down over the cream.
- **Keep clear:** the top third (blue only) and the bottom third (cream only). The center of the cream, below the cats' chins, must be empty: that is where the words, the button and the little cans go. Hanging paws stay near the left and right edges.
- **No more than two cats.** With one cat, it lies alone in the middle of the cushion.
- No text, no props, no shadows on the background, no border.

## The style

Hand-drawn **crayon / oil pastel on rough paper**: visible waxy grain, soft slightly broken edges, a fine paper tooth over the whole picture. Each cat is built from **big flat patches of color**, one patch per marking, with no outlines and almost no shading. **Faces are simple**: a small pink nose, a tiny dark line mouth, thin line eyes, a few fine whiskers. Soft, rounded, sleepy kitten proportions.

## Step 1: "before eating"

Upload one photo per cat and use this prompt. Replace the bracketed parts. For one cat, use the one-cat lines.

```
Draw [my cat / my two cats] from the photo(s) as a crayon / oil-pastel
illustration. Use the photos only for coat colors, markings and ear shape.

Format: portrait, 2:3.

Layout: two flat color blocks only. The top is a plain sky blue (#93CEE2).
The bottom is one big cream-white cushion (#FDEECF) that fills the full
width and everything below it; its top edge is a soft, slightly wavy line a
little below the middle of the picture.

[Two cats: The two cats lie side by side on the top edge of the cushion,
heads together in the middle, chins resting on the cushion, each with one
front leg hanging down over the cream near the left and right edges.]
[One cat: The cat lies alone in the middle of the top edge of the cushion,
chin resting on it, with one front leg hanging down over the cream to one
side.]

Mood: before eating. Sleepy and a little grumpy, waiting for food. Eyes
closed as short straight lines, a tiny downturned "Y" mouth, no blush.

Style: big flat patches of color, one patch per marking, with visible waxy
crayon grain, soft slightly broken edges and a fine rough-paper texture
over the whole picture. No outlines, no realistic fur, no gradients, no
shadows. Simple faces: small pink nose, tiny dark line mouth, a few fine
whiskers.

Keep the top third (blue) and the bottom third (cream) completely empty,
and keep the center of the cream below the cats empty. No text.
```

## Step 2: "after eating"

In the **same chat**, right after step 1, send:

```
Make a second version of this illustration: same cats, same colors and
markings, same blue block and cream cushion at the same height, same crayon
grain and paper texture. Now the cats have just eaten and are very happy:

[Two cats: one cat rolls onto its back with its belly up and paws curled,
the other leans its head against it, one paw hanging over the cushion.]
[One cat: the cat rolls onto its side with its belly showing and paws
curled, tail hanging over the cushion.]

Faces: eyes closed into happy upward curves, a soft pink blush patch on each
cheek, a small curved smile, and one cat licking its lips with a little
pink tongue.

Keep the top third (blue) and the bottom third (cream) completely empty,
and keep the center of the cream below the cats empty. No text.
```

## Checklist before you use the pictures

- Both are portrait 2:3 and the same size.
- The blue and the cream are the same colors in both, and the cushion's edge is at about the same height in both.
- At most two cats. Nothing but cream in the bottom third and in the center below the cats.
- Save them as `art/source/scene-before.png` and `art/source/scene-after.png` in your fork, then run `python3 art/make_backgrounds.py`. It crops them for each widget size into `art/bg/`.

## Colors of the widget (fixed)

Everything in the widget comes from two blocks: the **blue** on top, which stays empty, and the **cream** below, which carries every word and control. On the cream: dark text, a **pink button** (`#F99FA9`) with deep rose words (`#6E2236`), and one little can picture for each can today (a pale shadow of a can when there is none yet).

These colors, the blue and cream blocks and the can picture stay the same for everyone. **The only thing you change is the cats.**

## What we tried that did not work

- Flat geometric vector cats (circles and triangles): too stiff.
- Big cartoon eyes: not the look. Keep faces small and simple.
- Separate cat cut-outs on a beige paper or dark blue widget: replaced by this one-picture layout.
