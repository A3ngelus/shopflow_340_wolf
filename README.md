1. The Purpose:
The project is a point A to point B commerce database shop. With analytics and web application designed to give clean, operational, and raw CSV data. It is then loaded into a schema from Google Colab, to cloud databases, before being displayed in a interactive catalog on the web.  

**IMPORTANT DATA NOTICE**: ALL datasets used in the project are instructor provided to produce a fictional commerce data created for the educational product. No read customer data was used for this project. 

2. Explain:  Browser → Netlify page → Netlify Function/API → Aiven MySQL → JSON → Browser

Browser → Netlify page: The user visits the site, and interacts with inputs/filters/analytics. 
Netlify page → Netlify Function/API : The front end script sends the GET requests with queries to the API.
Netlify Function/API → Aiven MySQL: Netlify API opens a connection to the AIVEN database using the environment variables and TLS CA Certs. 
Aiven MySQL → JSON: AIVEN MySQL executes the queries, and retrieves the rows. It is serialized as JSON with HTTP status codes / headers. 
JSON → Browser: The website receives the JSON and renders the tables and catalog. 

3. Relational Schema

Source: custormers.csv
Table: customers
Role/Relationship: stores customer records (PK = customer_id) referenced by orders, abandoned_carts, support_tickets

Source: products.csv
Table: products
Role/Relationship: Stores catalog items (PK = product_id) referenced by orders, abandoned_carts, support_tickets

Source: orders.csv
Table: order
Role/Relationship: Stores order headers (PK = order_id) / (FK: customer_id to customers.customer_id), keeps track of order status, dates, and totals. 

Source: order_items.csv
Table: order_items
Role/Relationship: Line items joining order (FK: order_id to orders.order_id) and products (FK: product_id to products.product_id), tracks quantities and item prices. 

Source: product_reviews.csv
Table: reviews
Role/Relationship: Keeps track of product ratings and review records (PK = review_id), (FK: product_id to products.product_id) 

Source: abandoned_carts.csv
Table: abandoned_carts
Role/Relationship: Keeps track of uncompleted cart items, links to (FK: customer_id) abd (FK: product_id)

Source: support_tickets.csv
Table: support_tickets
Role/Relationship: Keeps track of customer support tickets (FK: customer_id)

4. Data Cleaning and Validation
   
a) Standardized the schema and columns in the product_reviews.csv cleanly into reviews table. Did this while preserving FK across related tables.
b) Kept the timestamps and dates consistent through the tables, cast numeric fields (price/stock_quantity/counts/ratings) to numeric vavlues, also stripped away extra space and/or inconsistent text when needed (primarily the emails). 
c) Identified missing or improper values per column and applied explicit handling rules. Example of this would be defaulting non-critical attributes, flagging incomplete records where required fields are missing. This would be NULL values. 
d) Checked for duplicate PK and ensured FK references where aligned with parent tables before loading rational tables with constraints.

5. Selected Queries / Database Views

Product Catalog: Supported the dynamic filtering by the search, category, price with returns through JSON. 
Business Analytics: Supported 4 types of queries, Top Products, Customer Segments, Revenue Analysis, and Order Status. 
  Top Products: Through top-products, ranked the products based on the delivered revenue, along with the orders, and category that it belonged to. 
  Customer Segments: Through segments, summarized customer distribution and metrics. Showed VIP, Regular, Premium customers and the amount of them. Their delivered orders and revenue.
  Revenue Analysis: Through revenue, shows the performance across the categories of the database. Electronics being the top in revenue and clothing being the top in units sold. 
  Order Status: Gives a summary of the status of the orders, along with the count of each status and the value. 

6. Roles Explained: avnadmin vs. shopflow_reader

avnadmin: This is the admin only as it has read and writes permissions, used for building the database and creation of the databades. Keeping it off public facing allows for the data to be untouched by destructive forces.
shopflow_reader: This user only has read permissions and it the public facing account used by Netlify. Because it has been granted selective SELECT privileges it cannot write, INSERT, UPDATE, DELETE or alter schema. This prevents malicious forces from changing and/or accessing the databases.

7. Instructions:

Step 1: Clone the repo to your local machine. 
Step 2: Run the DDL and Data loading scripts using the avnadmin account. 
Step 3: Configured Netlify using the following:

DB_HOST=your-mysql-host.example.com
DB_PORT=placeholder
DB_USER=shopflow_reader
DB_PASSWORD=your_reader_password_placeholder
DB_NAME=shopflow
DB_CA_CERT=placeholder CA

Step 4: Verify permission checks with shopflow_reader. Confirm the SELECT query succeeds and that INSERT was rejected. 
Step 5: Open the netlify URL, test the search, category, price, and clicked through the analytics. 
