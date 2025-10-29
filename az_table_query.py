from azure.data.tables import TableClient
from azure.identity import DefaultAzureCredential

# Replace with your storage account and table names
storage_account_name = "nuscookiestorage"
table_name = "ordertable"

# Create a TableClient using the Managed Identity
credential = DefaultAzureCredential()
table_client = TableClient(
    endpoint=f"https://nuscookiestorage.table.core.windows.net/",
    table_name=table_name,
    credential=credential
)

# Example: Query the table
entities = table_client.query_entities("PartitionKey eq 'delivery'")
for entity in entities:
    print(entity)
