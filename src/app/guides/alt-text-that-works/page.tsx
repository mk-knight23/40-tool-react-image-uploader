import type { Metadata } from "next";
import Link from "next/link";
import { pageMeta } from "@/lib/seo";
import { ArticleShell } from "@/components/content/article-shell";
import { getGuide } from "@/lib/content/guides";

const guide = getGuide("alt-text-that-works")!;

export const metadata: Metadata = pageMeta({
  title: guide.title,
  description: guide.description,
  path: `/guides/${guide.slug}`,
});

export default function Page() {
  return (
    <ArticleShell guide={guide}>
      <p>
        Alt text is the written description of an image that a screen reader announces, that shows when
        an image fails to load, and that search engines read. Good alt text makes a page usable for
        people who cannot see the picture. Bad alt text, or none at all, quietly shuts them out. This
        guide covers a repeatable way to write it, and where the optional AI assist fits without taking
        over the job.
      </p>

      <h2>Decorative or meaningful?</h2>
      <p>
        The first question for any image is whether it carries meaning or is just decoration. A photo
        that illustrates a point, a chart, a product shot, or a logo all carry information and need a
        description. A background texture or a purely ornamental flourish carries none, and the right
        move there is an empty alt attribute, which tells a screen reader to skip it. Describing
        decoration is as unhelpful as leaving meaning undescribed, because it adds noise a listener has
        to sit through.
      </p>

      <h2>Describe the point, not every pixel</h2>
      <p>
        Useful alt text captures what the image is there to communicate, in the context of the page
        around it. The same photo can need different alt text on different pages: a picture of a bridge
        on an engineering article might be described by its structure, while the same picture in a
        travel post might be described by its setting. Ask what a sighted reader takes from the image in
        this spot, and write that.
      </p>
      <p>
        Keep it concise, usually a sentence. There is no need to start with &ldquo;image of&rdquo; or
        &ldquo;photo of&rdquo;, because assistive technology already announces that it is an image.
        Front-load the important part, since some readers cut long descriptions off.
      </p>

      <h2>A repeatable pattern</h2>
      <ul>
        <li>Is it decoration? If yes, use empty alt text and stop.</li>
        <li>What is the one thing this image tells the reader here?</li>
        <li>Write that in a sentence, most important detail first.</li>
        <li>Drop &ldquo;image of&rdquo; and any detail that does not change the meaning.</li>
        <li>Read it aloud in place of the image; does the sentence still make sense?</li>
      </ul>

      <h2>Special cases worth knowing</h2>
      <p>
        A few images do not fit the one-sentence rule. For a chart or graph, describe the takeaway
        rather than the shape, and put the underlying numbers in the page text where everyone can reach
        them. For an image that contains text, include that text in the alt so it is not lost. For a
        functional image, such as a logo that links home, describe the action or destination rather than
        the picture.
      </p>

      <h2>Where the AI assist fits</h2>
      <p>
        VisualVault has an optional alt-text assist. When you trigger it, the image is downscaled in your
        browser and sent for a single request, and it returns a draft description as editable text. It
        is genuinely useful for getting past a blank field, especially across a batch of images. It is a
        starting point, not the final word.
      </p>
      <p>
        The reason to always edit the draft is that only you know the context. A model can describe what
        is visible in the picture, but it cannot know why that picture is on this page, and that context
        is what separates adequate alt text from good alt text. Read the draft, cut what does not matter
        here, and add the point the image is making. If the AI assist is unavailable, that is fine:
        writing it yourself with the pattern above is quick, and the honest fallback never invents a
        description.
      </p>

      <h2>Alt text is not a caption</h2>
      <p>
        A caption and alt text do different jobs, and mixing them up weakens both. A caption is
        visible to everyone and adds context, credit, or commentary next to the image. Alt text
        replaces the image for someone who cannot see it. If a photo already has a visible caption that
        describes it fully, the alt text can be shorter, or even empty, to avoid a screen reader
        announcing the same thing twice. Think about what a listener would hear as they move through
        the page, and cut the repetition.
      </p>

      <h2>One habit that helps</h2>
      <p>
        Write the alt text when you add the image, not as a cleanup pass later. A blank alt field is easy
        to forget once the page looks finished, and a page full of missing descriptions is a much bigger
        job than a sentence at a time. If you apply alt text or a caption to an image in VisualVault, it
        is saved into that image&apos;s local library metadata, so it travels with the file.
      </p>

      <p>
        For how the optional assists handle your images, see the{" "}
        <Link href="/privacy">privacy page</Link>. To try the alt-text assist on a real image,{" "}
        <Link href="/tool">open the tool</Link>.
      </p>
    </ArticleShell>
  );
}
