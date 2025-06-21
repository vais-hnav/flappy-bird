    # Use the official Nginx image as a base
    FROM nginx:1.21-alpine

    # Copy our static frontend files to the Nginx HTML directory
    COPY . /usr/share/nginx/html

    # Copy our custom Nginx configuration
    COPY nginx.conf /etc/nginx/conf.d/default.conf