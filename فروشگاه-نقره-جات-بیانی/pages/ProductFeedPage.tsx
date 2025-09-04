import React, { useMemo } from 'react';
import { useProducts } from '../context/ProductContext';

const ProductFeedPage = (): React.ReactNode => {
    const { products } = useProducts();

    const xmlFeed = useMemo(() => {
        // Construct the base URL carefully to work with hash routing
        const baseUrl = `${window.location.origin}${window.location.pathname.replace('index.html', '')}#/product/`;

        // Function to escape XML special characters
        const escapeXml = (unsafe: string): string => {
            if (typeof unsafe !== 'string') {
                return '';
            }
            return unsafe.replace(/[<>&'"]/g, (c) => {
                switch (c) {
                    case '<': return '&lt;';
                    case '>': return '&gt;';
                    case '&': return '&amp;';
                    case '\'': return '&apos;';
                    case '"': return '&quot;';
                    default: return c;
                }
            });
        };

        const productItems = products.map(product => `
      <item>
        <g:id>${escapeXml(product.id)}</g:id>
        <g:title>${escapeXml(product.name)}</g:title>
        <g:description>${escapeXml(product.description)}</g:description>
        <g:link>${baseUrl}${product.id}</g:link>
        <g:image_link>${escapeXml(product.imageUrl)}</g:image_link>
        <g:availability>in stock</g:availability>
        <g:price>${product.price * 10} IRR</g:price>
        <g:brand>نقره‌جات بیانی</g:brand>
        <g:condition>new</g:condition>
      </item>`).join('');

        return `<?xml version="1.0"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>فروشگاه نقره‌جات بیانی - فید محصولات</title>
    <link>${window.location.origin}</link>
    <description>آخرین محصولات فروشگاه نقره‌جات بیانی</description>
    ${productItems}
  </channel>
</rss>`;
    }, [products]);

    // This page is intended to be an XML feed. 
    // In a real app, you'd serve this with an XML content type.
    // For this prototype, we display it as pre-formatted text.
    return (
        <pre style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-all', direction: 'ltr', textAlign: 'left', fontSize: '12px', padding: '1rem' }}>
            {xmlFeed}
        </pre>
    );
};

export default ProductFeedPage;
