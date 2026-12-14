# Make your own cats

The widget shows two pictures of each cat: **before eating** and **after eating**. This page has the prompts that produced the pictures in [`source/`](source), so you can make the same two pictures from a photo of your own cat with any image-generation AI that accepts a reference photo.

| | Before eating | After eating |
|---|---|---|
| Orange tabby | `source/orange-before.png` | `source/orange-after.png` |
| Gray tortie | `source/tortie-before.png` | `source/tortie-after.png` |

## The style, in one paragraph

A hand-drawn **crayon / oil-pastel** illustration with visible waxy grain and rough, slightly broken edges. The cat is built from **big flat patches of color**, like cut paper: one patch per marking, no outlines, no shading, no gradients. **Eyes and face are simple**: a small pink triangle nose, a tiny dark line mouth, three short dark whisker strokes on each side. Behind the cat is one loose **scribbled blob of a single flat color** (blue for a warm-colored cat, orange for a gray or dark cat). Everything sits on **pale beige paper with a rough, fibrous texture**. Square image, cat centered, lots of empty paper around it.

## Step 1: the "before eating" picture

Upload a photo of your cat and use this prompt. Replace the bracketed parts.

```
Draw this cat as a crayon / oil-pastel illustration, using the photo only for
its coat colors, markings, eye color and pose.

Style: big flat patches of color like cut paper, one patch per marking, with
visible waxy crayon grain and rough, slightly broken edges. No outlines, no
shading, no gradients, no realistic fur.

Face: simple. Small round eyes: a flat [eye color] iris with a small black
dot pupil, on a small off-white eye shape. A small pink triangle nose. A tiny
dark "Y"-shaped line mouth, neutral and a little serious. Three short dark
crayon whisker strokes on each side. Ears are simple triangles with a flat
[pink / dark] inner patch.

The cat is [sitting upright looking up, tail curled up beside it / lying down
as a loaf with one front paw showing], facing the viewer, wide-eyed and
waiting for food.

Background: one loose scribbled blob of flat [dusty blue / mustard orange]
crayon behind the cat, on pale beige paper with a rough fibrous texture.
Square image, the cat centered, generous empty paper around it. No text.
```

## Step 2: the "after eating" picture

In the **same chat**, right after step 1 (so the AI keeps the first picture as its reference), send:

```
Make a second version of this exact illustration: same cat, same pose, same
colors, same background blob, same paper, same crayon grain. Change only the
face, so the cat looks very happy after eating:

- eyes closed into two short dark upward-curved arcs (a happy squint)
- a soft pink crayon blush patch on each cheek
- the mouth is a small curved smile, with a little pink tongue licking out
  to one side

Do not change anything else. The two pictures must line up when swapped.
```

## Checklist before you use the pictures

- Both pictures are square and the same size, and the cat does not move between them.
- The paper color is the same pale beige in both (around `#E4D2B8`).
- Only the eyes, cheeks and mouth differ.
- Name them `<name>-before.png` and `<name>-after.png`, put them in `art/source/`, set the file names and crop boxes in `make_hero.py`, and run:

```bash
python3 art/make_hero.py
```

That cuts the cats (with their color blobs) out of the paper and writes `before.png` and `after.png` (both cats side by side, transparent around them) and `grain.png` (a see-through paper grain the widget lays over its beige background). The cut-out works because the paper is one even pale color, so keep the paper plain in your pictures. Then follow "Use it with your own cats" in the [README](../README.md).

## What we tried that did not work

- Flat geometric vector cats (circles and triangles): too stiff.
- Big cartoon eyes: not the look. Keep the eyes small and simple.
- A blue widget background: the beige paper is part of the style.
