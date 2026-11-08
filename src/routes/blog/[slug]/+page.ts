import { error } from '@sveltejs/kit';
import { getAllPosts, getPostBySlug, getPublishedSlugs } from '$lib/utils/posts';
import type { PageLoad } from './$types';

export const prerender = true;

export function entries() {
	return getPublishedSlugs().map((slug) => ({ slug }));
}

export const load: PageLoad = ({ params }) => {
	const post = getPostBySlug(params.slug);
	if (!post || !post.meta.published) {
		throw error(404, 'Post not found');
	}
	const latestPosts = getAllPosts()
		.filter((other) => other.meta.slug !== params.slug)
		.slice(0, 3)
		.map((other) => other.meta);
	return { post, latestPosts };
};
