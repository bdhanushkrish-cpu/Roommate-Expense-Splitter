let members = [];
let expenses = [];

function addMember() {
  const input = document.getElementById("memberName");
  const name = input.value.trim();

  if (!name) {
    alert("Please enter a roommate name.");
    return;
  }

  if (members.some(m => m.name.toLowerCase() === name.toLowerCase())) {
    alert("This roommate already exists.");
    return;
  }

  members.push({
    name: name,
    days: 30,
    paid: 0,
    share: 0
  });

  input.value = "";
  updatePage();
}

function addExpense() {
  const title = document.getElementById("expenseTitle").value.trim();
  const amount = Number(document.getElementById("expenseAmount").value);
  const payer = document.getElementById("paidBy").value;
  const type = document.getElementById("splitType").value;

  if (members.length < 1) {
    alert("Add roommates first.");
    return;
  }

  if (!title || !Number.isFinite(amount) || amount <= 0 || !payer) {
    alert("Please enter valid expense details.");
    return;
  }

  expenses.push({
    title: title,
    amount: amount,
    payer: payer,
    type: type
  });

  document.getElementById("expenseTitle").value = "";
  document.getElementById("expenseAmount").value = "";

  updatePage();
}

function calculateShares() {
  members.forEach(member => {
    member.paid = 0;
    member.share = 0;
  });

  expenses.forEach(expense => {
    const payer = members.find(m => m.name === expense.payer);

    if (payer) payer.paid += expense.amount;

    let totalWeight = members.reduce((sum, m) => {
      return sum + (expense.type === "days" ? m.days : 1);
    }, 0);

    if (totalWeight === 0) return;

    members.forEach(member => {
      const weight = expense.type === "days" ? member.days : 1;
      member.share += expense.amount * weight / totalWeight;
    });
  });
}

function updatePage() {
  calculateShares();

  document.getElementById("totalExpense").textContent =
    "₹" + expenses.reduce((sum, e) => sum + e.amount, 0).toFixed(2);

  document.getElementById("memberCount").textContent = members.length;

  const memberList = document.getElementById("memberList");
  const paidBy = document.getElementById("paidBy");

  memberList.innerHTML = "";
  paidBy.innerHTML = '<option value="">Select roommate</option>';

  members.forEach(member => {
    const li = document.createElement("li");
    const name = document.createElement("span");
    const days = document.createElement("input");
    const remove = document.createElement("button");

    name.textContent = member.name;
    days.type = "number";
    days.min = "1";
    days.max = "30";
    days.value = member.days;
    days.title = "Days stayed this month";
    days.style.width = "75px";
    days.style.margin = "0";
    days.setAttribute("aria-label", member.name + " days stayed");

    days.addEventListener("change", () => {
      const value = Number(days.value);
      if (!Number.isInteger(value) || value < 1 || value > 30) {
        alert("Enter days from 1 to 30.");
        days.value = member.days;
        return;
      }
      member.days = value;
      updatePage();
    });

    remove.textContent = "Remove";
    remove.onclick = () => {
      if (expenses.some(e => e.payer === member.name)) {
        alert("This roommate has expenses. Do not remove them yet.");
        return;
      }
      members = members.filter(m => m !== member);
      updatePage();
    };

    li.append(name, days, remove);
    memberList.appendChild(li);

    const option = document.createElement("option");
    option.value = member.name;
    option.textContent = member.name;
    paidBy.appendChild(option);
  });

  const expenseList = document.getElementById("expenseList");
  expenseList.innerHTML = "";

  if (expenses.length === 0) {
    expenseList.textContent = "No expenses added yet.";
  }

  expenses.forEach(expense => {
    const item = document.createElement("div");
    item.className = "expense-item";
    item.textContent =
      expense.title + " – ₹" + expense.amount.toFixed(2) +
      " (Paid by " + expense.payer + ")";
    expenseList.appendChild(item);
  });

  const balanceList = document.getElementById("balanceList");
  balanceList.innerHTML = "";

  members.forEach(member => {
    const balance = member.paid - member.share;
    const item = document.createElement("div");
    item.className = "balance-item";
    const description = document.createElement("span");
    const amount = document.createElement("strong");

    description.textContent = member.name;
    amount.textContent = (balance >= 0 ? "Gets back ₹" : "Owes ₹") +
      Math.abs(balance).toFixed(2);

    item.append(description, amount);
    balanceList.appendChild(item);
  });
}

updatePage();
