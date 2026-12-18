/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "placehold.co",
                // pathname: "/**/*"
            },
            {
                // Project screenshots kept in the project repos themselves
                protocol: "https",
                hostname: "raw.githubusercontent.com",
                pathname: "/Kalpak43/**",
            }
        ]
    },
    // Ship local Markdown posts with the route that reads them at runtime.
    outputFileTracingIncludes: {
        "/api/blogs/[slug]": ["./src/content/blogs/**/*.md"],
    },
    // Serve S3 media under our own domain: /media/<key> → <S3_MEDIA_URL>/<key>.
    async rewrites() {
        const s3 = process.env.S3_MEDIA_URL?.replace(/\/+$/, "");
        if (!s3) return [];
        return [
            {
                source: "/media/:path*",
                destination: `${s3}/:path*`,
            },
            {
                source: "/resume/",
                destination: `${s3}/Kalpak_Goshikwar_FullStack.pdf`,
            },
        ];
    },
};

export default nextConfig;
